const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const e = require('./engine.js');
const p = require('./project.js');

function mk(root, name, cmd) {
  const dir = p.resolve(root, name, '.');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(p.resolve(root, name, 'memory.md'), 'notes of ' + name + '\n');
  const f = p.resolve(root, name, 'state.json');
  e.save(f, { version: 1, project: name, tasks: [{ id: 'T1', title: 't', deps: [], status: 'PENDING', cmd, maxAttempts: 2 }] });
  return f;
}

test('two projects keep separate state, memory and approvals', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'iso-'));
  const fa = mk(root, 'alpha', 'true');
  const fb = mk(root, 'beta', 'false');
  const a = e.load(fa), b = e.load(fb);
  e.step(a, () => ({ ok: true, sha: 'aaa111', log: '' }));
  e.approve(a, 'T1', 'rev', 'aaa111'); e.save(fa, a);
  e.step(b, () => ({ ok: false, sha: 'bbb222', log: 'fail' })); e.save(fb, b);
  assert.strictEqual(e.load(fa).tasks[0].status, 'DONE');
  assert.strictEqual(e.load(fb).tasks[0].status, 'PENDING');
  assert.strictEqual(fs.readFileSync(p.resolve(root, 'alpha', 'memory.md'), 'utf8'), 'notes of alpha\n');
  assert.strictEqual(fs.readFileSync(p.resolve(root, 'beta', 'memory.md'), 'utf8'), 'notes of beta\n');
  // alpha's approved SHA does not count in beta, and beta's state never shows alpha's approvals
  assert.strictEqual(p.approvalValid(e.load(fa), 'alpha', 'T1', 'aaa111'), true);
  assert.strictEqual(p.approvalValid(e.load(fb), 'beta', 'T1', 'aaa111'), false);
  assert.strictEqual(p.approvalValid(e.load(fa), 'beta', 'T1', 'aaa111'), false);
  assert.strictEqual((e.load(fb).tasks[0].approvals || []).length, 0);
});

test('an agent bound to one project cannot reach the other project or the parent folder', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'iso-'));
  mk(root, 'alpha', 'true'); mk(root, 'beta', 'true');
  assert.throws(() => p.resolve(root, 'alpha', '../beta/memory.md'), /escapes/);
  assert.throws(() => p.resolve(root, 'alpha', '../../etc/passwd'), /escapes/);
  assert.throws(() => p.resolve(root, 'alpha', '/etc/passwd'), /escapes/);
  assert.throws(() => p.resolve(root, '../beta', 'x'), /bad project name/);
  assert.ok(p.resolve(root, 'alpha', 'sub/file.txt').includes('alpha'));
});
