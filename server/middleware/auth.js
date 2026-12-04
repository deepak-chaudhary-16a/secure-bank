const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { httpError, asyncHandler } = require('../utils/helpers');

exports.protect = asyncHandler(async (req, res, next) => {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) throw httpError(401, 'Please login first');
  let payload;
  try { payload = jwt.verify(h.slice(7), process.env.JWT_SECRET); }
  catch { throw httpError(401, 'Session expired, login again'); }
  const user = await User.findById(payload.id);
  if (!user) throw httpError(401, 'User no longer exists');
  if (user.blocked) throw httpError(403, 'Your profile is blocked. Contact support.');
  req.user = user;
  next();
});
exports.adminOnly = (req, res, next) =>
  req.user.role === 'admin' ? next() : next(httpError(403, 'Admin access only'));
exports.notFound = (req, res, next) => next(httpError(404, `Route not found: ${req.originalUrl}`));
exports.errorHandler = (err, req, res, next) => { // eslint-disable-line
  let status = err.status || 500, message = err.message || 'Server error';
  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => e.message).join(', '); }
  if (err.code === 11000) { status = 409; message = 'Already exists: ' + Object.keys(err.keyValue || {}).join(', '); }
  if (err.name === 'CastError') { status = 400; message = 'Invalid id'; }
  if (status === 500) console.error(err);
  res.status(status).json({ message });
};
