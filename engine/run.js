// Runs the engine against a state file. Each task has a `cmd` that is executed for real.
// Usage: node engine/run.js <state.json> [maxSteps]
// Write-ahead: the RUNNING state is saved to disk BEFORE the task command runs, so if the
// coordinator dies mid-task, the next run resumes that task instead of losing it.
// DIE_MID=1 simulates a coordinator crash right after the task is marked RUNNING.
const { spawnSync } = require('node:child_process');
const e = require('./engine.js');
const file = process.argv[2];
const max = Number(process.argv[3] || 50);
const state = e.load(file);
const runner = (t) => {
  e.save(file, state);
  if (process.env.DIE_MID === '1') { console.log('CRASH while running ' + t.id); process.exit(137); }
  const r = spawnSync('sh', ['-c', t.cmd], { encoding: 'utf8', timeout: 60000 });
  return { ok: r.status === 0, sha: process.env.GITHUB_SHA || 'local', log: (r.stdout + r.stderr).trim().slice(-300) };
};
for (let i = 0; i < max; i++) {
  const r = e.step(state, runner);
  e.save(file, state);
  console.log(JSON.stringify(r));
  if (r.done) break;
  const t = state.tasks.find(x => x.id === r.task);
  // Review role: approves only on the same SHA the task ran at. Off unless AUTO_REVIEW=1.
  if (t && t.status === 'IN_REVIEW' && process.env.AUTO_REVIEW === '1') {
    e.approve(state, t.id, 'reviewer-role', t.sha); e.save(file, state);
  }
}
