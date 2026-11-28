// Minimal task engine: dependencies, retries, resume, SHA-bound approvals.
// State is plain JSON so any coordinator (or a replacement) can resume from it.
const fs = require('node:fs');

function load(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function save(file, s) { fs.writeFileSync(file, JSON.stringify(s, null, 2) + '\n'); }

// A task is ready when it is PENDING and every dependency is DONE.
function nextReady(state) {
  return state.tasks.find(t => t.status === 'PENDING' &&
    t.deps.every(d => (state.tasks.find(x => x.id === d) || {}).status === 'DONE'));
}

// Run one task. `runner(task)` returns {ok:boolean, sha:string, log:string}.
// A task that was RUNNING when the coordinator died is resumed, not restarted from scratch:
// its attempt counter is kept so retries are never reset by a crash.
function step(state, runner) {
  const resumable = state.tasks.find(t => t.status === 'RUNNING');
  const t = resumable || nextReady(state);
  if (!t) return { done: true };
  t.status = 'RUNNING';
  t.attempts = (t.attempts || 0) + 1;
  t.history = t.history || [];
  const r = runner(t);
  t.history.push({ attempt: t.attempts, ok: r.ok, sha: r.sha, log: r.log });
  if (r.ok) { t.status = 'IN_REVIEW'; t.sha = r.sha; }
  else if (t.attempts >= (t.maxAttempts || 3)) t.status = 'FAILED';
  else t.status = 'PENDING';
  return { task: t.id, status: t.status };
}

// Approval is bound to a commit SHA. It only counts while the task's current SHA equals it.
function approve(state, id, reviewer, sha) {
  const t = state.tasks.find(x => x.id === id);
  if (t.status !== 'IN_REVIEW') throw new Error('not in review');
  if (sha !== t.sha) throw new Error('approval SHA does not match current commit');
  t.approvals = (t.approvals || []).filter(a => a.sha === t.sha);
  t.approvals.push({ reviewer, sha });
  if (t.approvals.length >= (t.needApprovals || 1)) t.status = 'DONE';
  return t.status;
}

// A new commit voids approvals and sends the task back through test + review.
function newCommit(state, id, sha) {
  const t = state.tasks.find(x => x.id === id);
  t.sha = sha; t.approvals = []; t.status = 'PENDING'; t.attempts = 0;
  t.history = (t.history || []).concat({ voided_by: sha });
}

// Rollback: restore a snapshot, keeping a record of why.
function rollback(state, snapshot, reason) {
  const restored = JSON.parse(JSON.stringify(snapshot));
  restored.rollbacks = (state.rollbacks || []).concat({ reason, to: snapshot.version });
  return restored;
}

module.exports = { load, save, nextReady, step, approve, newCommit, rollback };
