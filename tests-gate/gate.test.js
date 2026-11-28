// Acceptance tests owned by the repo owner. Run by the base-owned gate workflow.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const calc = require(path.resolve(process.env.APP_DIR || '.', 'calc.js'));
test('gate: add is correct', () => assert.strictEqual(calc.add(10, 5), 15));
test('gate: sub is correct', () => assert.strictEqual(calc.sub(10, 5), 5));
test('gate: add is not subtraction', () => assert.notStrictEqual(calc.add(1, 1), 0));
