const test = require('node:test');
const assert = require('node:assert');
const calc = require('../calc.js');
test('add', () => assert.strictEqual(calc.add(2, 3), 5));
test('sub', () => assert.strictEqual(calc.sub(5, 3), 2));
