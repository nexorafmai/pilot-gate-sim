const test = require('node:test');
const assert = require('node:assert');
const e = require('./engine.js');
const mk = () => ({ version: 1, tasks: [
  { id: 'A', deps: [], status: 'PENDING', maxAttempts: 3 },
  { id: 'B', deps: ['A'], status: 'PENDING' },
]});
const ok = sha => () => ({ ok: true, sha, log: 'ok' });

test('dependency order: B waits for A', () => {
  const s = mk();
  assert.strictEqual(e.nextReady(s).id, 'A');
  e.step(s, ok('s1')); e.approve(s, 'A', 'r1', 's1');
  assert.strictEqual(e.nextReady(s).id, 'B');
});
test('B is not ready while A is not DONE', () => {
  const s = mk(); e.step(s, ok('s1'));
  assert.strictEqual(e.nextReady(s), undefined);
});
test('retries then FAILED', () => {
  const s = mk(); let n = 0;
  const bad = () => ({ ok: false, sha: 'x', log: 'fail ' + (++n) });
  e.step(s, bad); e.step(s, bad); const r = e.step(s, bad);
  assert.strictEqual(s.tasks[0].status, 'FAILED'); assert.strictEqual(r.status, 'FAILED'); assert.strictEqual(n, 3);
});
test('resume after crash keeps attempt counter', () => {
  const s = mk(); s.tasks[0].status = 'RUNNING'; s.tasks[0].attempts = 2;
  const r = e.step(s, ok('s9'));
  assert.strictEqual(r.task, 'A'); assert.strictEqual(s.tasks[0].attempts, 3);
});
test('approval must match the current SHA', () => {
  const s = mk(); e.step(s, ok('s1'));
  assert.throws(() => e.approve(s, 'A', 'r1', 'old'), /does not match/);
});
test('new commit voids approval and requires redo', () => {
  const s = mk(); s.tasks[0].needApprovals = 2; e.step(s, ok('s1')); e.approve(s, 'A', 'r1', 's1');
  e.newCommit(s, 'A', 's2');
  assert.strictEqual(s.tasks[0].status, 'PENDING'); assert.deepStrictEqual(s.tasks[0].approvals, []);
  e.step(s, ok('s2'));
  assert.strictEqual(e.approve(s, 'A', 'r2', 's2'), 'IN_REVIEW');
});
test('rollback restores snapshot and records reason', () => {
  const s = mk(); const snap = JSON.parse(JSON.stringify(s));
  e.step(s, ok('s1')); e.approve(s, 'A', 'r', 's1');
  const r = e.rollback(s, snap, 'bad release');
  assert.strictEqual(r.tasks[0].status, 'PENDING'); assert.strictEqual(r.rollbacks[0].reason, 'bad release');
});
