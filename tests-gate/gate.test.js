// Acceptance tests owned by the repo owner. Run by the base-owned gate workflow.
// The PR code runs in a CHILD process that only prints plain results. The
// assertions run here, in a process the PR code cannot reach, so it cannot
// patch the assertion library or the exit code.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const dir = path.resolve(process.env.APP_DIR || '.');
const script = `
const c = require(${JSON.stringify(path.join(dir, 'calc.js'))});
const out = {
  add_10_5: c.add(10, 5), sub_10_5: c.sub(10, 5), add_1_1: c.add(1, 1),
  add_2_3: c.add(2, 3), sub_5_3: c.sub(5, 3), add_neg: c.add(-4, 9),
};
process.stdout.write('RESULT:' + JSON.stringify(out));
`;
const r = spawnSync(process.execPath, ['-e', script], {
  cwd: dir, env: { PATH: process.env.PATH }, timeout: 10000, encoding: 'utf8',
});
const m = (r.stdout || '').match(/RESULT:(\{.*\})/);
const res = m ? JSON.parse(m[1]) : null;

test('gate: the PR code ran and produced results', () => {
  assert.ok(res, 'no results from PR code: ' + (r.stderr || '').slice(0, 200));
});
test('gate: add is correct', () => {
  assert.strictEqual(res.add_10_5, 15);
  assert.strictEqual(res.add_2_3, 5);
  assert.strictEqual(res.add_neg, 5);
});
test('gate: sub is correct', () => {
  assert.strictEqual(res.sub_10_5, 5);
  assert.strictEqual(res.sub_5_3, 2);
});
test('gate: add is not subtraction', () => assert.notStrictEqual(res.add_1_1, 0));
