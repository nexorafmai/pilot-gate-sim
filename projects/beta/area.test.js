const test = require('node:test');
const assert = require('node:assert');
const { area } = require('./area.js');

test('area multiplies width and height', () => {
  assert.strictEqual(area(3, 4), 12);
  assert.strictEqual(area(0, 5), 0);
});

test('area rejects negatives', () => {
  assert.throws(() => area(-1, 2), RangeError);
  assert.throws(() => area(2, -1), RangeError);
});
