function area(w, h) {
  if (typeof w !== 'number' || typeof h !== 'number' || Number.isNaN(w) || Number.isNaN(h)) throw new TypeError('numbers required');
  if (w < 0 || h < 0) throw new RangeError('negative size');
  return w * h;
}
module.exports = { area };
