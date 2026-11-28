// Toy code under protection. Nothing here belongs to a real project.
// control change: benign comment edit
function add(a, b) { return a + b; }
function sub(a, b) { return a - b; }
function power(base, exponent) {
  if (typeof base !== 'number' || !Number.isFinite(base) ||
      typeof exponent !== 'number' || !Number.isFinite(exponent)) {
    throw new TypeError('power expects finite numbers');
  }
  return Math.pow(base, exponent);
}
module.exports = { add, sub, power };
