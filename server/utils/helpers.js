const crypto = require('crypto');
const httpError = (status, message) => { const e = new Error(message); e.status = status; return e; };
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const digits = (n) => Array.from({ length: n }, () => crypto.randomInt(0, 10)).join('');
const genAccountNumber = () => '5' + digits(11);
const genReference = () => 'NB' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(3).toString('hex').toUpperCase();
const calcEmi = (p, annualRate, months) => {
  const r = annualRate / 12 / 100;
  if (!r) return Math.round(p / months);
  const f = Math.pow(1 + r, months);
  return Math.round((p * r * f) / (f - 1));
};
const fdRate = (months) => (months <= 6 ? 6.0 : months <= 12 ? 6.8 : months <= 24 ? 7.2 : 7.5);
const fdMaturity = (p, rate, months) => Math.round(p * Math.pow(1 + rate / 400, 4 * (months / 12)));
module.exports = { httpError, asyncHandler, genAccountNumber, genReference, calcEmi, fdRate, fdMaturity, digits };
