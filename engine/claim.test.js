const test = require('node:test');
const assert = require('node:assert');
const c = require('./claim.js');
const mk = () => ({ project: 'p', tasks: [
  { id: 'A', deps: [], status: 'PENDING', maxAttempts: 3 },
  { id: 'B', deps: [], status: 'PENDING', maxAttempts: 3 },
  { id: 'C', deps: ['A', 'B'], status: 'PENDING', maxAttempts: 3 }] });

test('two agents get different tasks and never the same one', () => {
  const s = mk();
  const a = c.claim(s, 'agent1', 1000), b = c.claim(s, 'agent2', 1000);
  assert.notStrictEqual(a.id, b.id);
  assert.strictEqual(c.claim(s, 'agent3', 1000), null); // C waits for A and B
});

test('dependency: C only after A and B are DONE', () => {
  const s = mk();
  const a = c.claim(s, 'a1', 1000), b = c.claim(s, 'a2', 1000);
  c.release(s, a.id, 'a1', true, 'x'); s.tasks.find(t => t.id === a.id).status = 'DONE';
  assert.strictEqual(c.claim(s, 'a3', 1000), null);
  c.release(s, b.id, 'a2', true, 'x'); s.tasks.find(t => t.id === b.id).status = 'DONE';
  assert.strictEqual(c.claim(s, 'a3', 1000).id, 'C');
});

test('a dead agent lease is taken over once, attempts kept, no double run while alive', () => {
  const s = mk();
  const a = c.claim(s, 'a1', 1000, 500);
  assert.strictEqual(c.claim(s, 'a2', 1200).id, 'B'); // a1 still alive, a2 gets B
  const t = c.claim(s, 'a3', 2000); // a1 lease expired
  assert.strictEqual(t.id, a.id); assert.strictEqual(t.owner, 'a3'); assert.strictEqual(t.attempts, 1);
  assert.throws(() => c.release(s, a.id, 'a1', true, 'x'), /not the owner/); // the dead agent cannot report late
});

test('file conflict is refused', () => {
  const s = mk();
  c.claimFile(s, 'src/x.js', 'a1');
  assert.throws(() => c.claimFile(s, 'src/x.js', 'a2'), /held by a1/);
  c.claimFile(s, 'src/x.js', 'a1');
});
