const test = require('node:test');
const assert = require('node:assert');
const calc = require('../calc.js');
test('add', () => assert.strictEqual(calc.add(2, 3), 5));
test('sub', () => assert.strictEqual(calc.sub(5, 3), 2));
test('power', () => assert.strictEqual(calc.power(2, 3), 8));
test('power with zero exponent', () => assert.strictEqual(calc.power(5, 0), 1));
test('power rejects non-number base', () => assert.throws(() => calc.power('2', 3), TypeError));
test('power rejects non-number exponent', () => assert.throws(() => calc.power(2, '3'), TypeError));
test('power rejects non-finite arguments', () => {
  assert.throws(() => calc.power(Infinity, 2), TypeError);
  assert.throws(() => calc.power(2, NaN), TypeError);
});
