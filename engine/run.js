// Runs the engine against a state file. Each task has a `cmd` that is executed for real.
// Usage: node engine/run.js <state.json> [maxSteps]
const { spawnSync } = require('node:child_process');
const e = require('./engine.js');
const file = process.argv[2];
const max = Number(process.argv[3] || 50);
const state = e.load(file);
const runner = (t) => {
  const r = spawnSync('sh', ['-c', t.cmd], { encoding: 'utf8', timeout: 60000 });
  return { ok: r.status === 0, sha: process.env.GITHUB_SHA || 'local', log: (r.stdout + r.stderr).trim().slice(-300) };
};
for (let i = 0; i < max; i++) {
  const r = e.step(state, runner);
  e.save(file, state);
  console.log(JSON.stringify(r));
  if (r.done) break;
  // A task that reaches review is auto-approved ONLY by the review role on the same SHA.
  const t = state.tasks.find(x => x.id === r.task);
  if (t && t.status === 'IN_REVIEW' && process.env.AUTO_REVIEW === '1') {
    e.approve(state, t.id, 'reviewer-role', t.sha); e.save(file, state);
  }
}
