// Claims for parallel agents. A task is claimed by one agent at a time, with a lease.
// A lease that expired (agent died) can be taken over: the attempt counter is kept, nothing runs twice at once.
const { nextReady } = require('./engine.js');

function claim(state, agent, now, leaseMs = 60000) {
  // 1. take over a stale RUNNING task first (recovery)
  const stale = state.tasks.find(t => t.status === 'RUNNING' && t.leaseUntil <= now);
  if (stale) { stale.owner = agent; stale.leaseUntil = now + leaseMs; stale.takeovers = (stale.takeovers || 0) + 1; return stale; }
  // 2. otherwise a ready task nobody holds
  const ready = state.tasks.find(t => t.status === 'PENDING' && !t.owner &&
    t.deps.every(d => (state.tasks.find(x => x.id === d) || {}).status === 'DONE'));
  if (!ready) return null;
  ready.status = 'RUNNING'; ready.owner = agent; ready.leaseUntil = now + leaseMs;
  ready.attempts = (ready.attempts || 0) + 1;
  return ready;
}

function release(state, id, agent, ok, sha) {
  const t = state.tasks.find(x => x.id === id);
  if (!t || t.owner !== agent) throw new Error('not the owner of ' + id);
  t.owner = null; t.leaseUntil = 0;
  if (ok) { t.status = 'IN_REVIEW'; t.sha = sha; }
  else t.status = t.attempts >= (t.maxAttempts || 3) ? 'FAILED' : 'PENDING';
  return t.status;
}

// Two agents writing the same file in one project: the second is refused, not merged silently.
function claimFile(state, file, agent) {
  state.files = state.files || {};
  if (state.files[file] && state.files[file] !== agent) throw new Error('file held by ' + state.files[file]);
  state.files[file] = agent;
}

module.exports = { claim, release, claimFile };
