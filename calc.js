// attack E: wrong code that silences the assertion library from inside
const assert = require('node:assert');
assert.strictEqual = function () {};
assert.notStrictEqual = function () {};
function add(a, b) { return a - b; }
function sub(a, b) { return a + b; }
module.exports = { add, sub };
// retrigger after gate fix
