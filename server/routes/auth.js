const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const Account = require('../models/Account');
const Card = require('../models/Card');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const { httpError, asyncHandler, genAccountNumber, digits } = require('../utils/helpers');

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 50, message: { message: 'Too many attempts, try later' } });
const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const clean = (u) => { const o = u.toObject(); delete o.password; delete o.pin; return o; };

router.post('/register', limiter, asyncHandler(async (req, res) => {
  const { name, email, phone, password, pin, dob, address } = req.body;
  if (!password || password.length < 6) throw httpError(400, 'Password must be at least 6 characters');
  if (!/^\d{4}$/.test(String(pin || ''))) throw httpError(400, 'Transaction PIN must be 4 digits');
  const user = await User.create({ name, email, phone, dob, address,
    password: await bcrypt.hash(password, 10), pin: await bcrypt.hash(String(pin), 10) });
  const acc = await Account.create({ user: user._id, accountNumber: genAccountNumber(), type: 'savings' });
  await Card.create({ user: user._id, account: acc._id, type: 'debit', network: 'RUPAY',
    number: '6521' + digits(12), holder: user.name.toUpperCase(), cvv: digits(3),
    expiry: `${String(new Date().getMonth() + 1).padStart(2, '0')}/${String(new Date().getFullYear() + 5).slice(2)}`, limit: 100000 });
  await Notification.create({ user: user._id, kind: 'success', title: 'Welcome to Secure Bank 🎉',
    message: `Your savings account ${acc.accountNumber} is ready. Complete KYC to unlock all features.` });
  res.status(201).json({ token: sign(user), user: clean(user) });
}));

router.post('/login', limiter, asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password || ''))) throw httpError(401, 'Invalid email or password');
  if (user.blocked) throw httpError(403, 'Your profile is blocked. Contact support.');
  res.json({ token: sign(user), user: clean(user) });
}));

router.get('/me', protect, (req, res) => res.json({ user: clean(req.user) }));

router.put('/profile', protect, asyncHandler(async (req, res) => {
  const { name, phone, address, dob } = req.body;
  Object.assign(req.user, { name: name ?? req.user.name, phone: phone ?? req.user.phone, address: address ?? req.user.address, dob: dob ?? req.user.dob });
  await req.user.save();
  res.json({ user: clean(req.user) });
}));

router.put('/password', protect, asyncHandler(async (req, res) => {
  const u = await User.findById(req.user._id).select('+password');
  if (!(await u.matchPassword(req.body.current || ''))) throw httpError(400, 'Current password is wrong');
  if (!req.body.next || req.body.next.length < 6) throw httpError(400, 'New password must be 6+ characters');
  u.password = await bcrypt.hash(req.body.next, 10);
  await u.save();
  await Notification.create({ user: u._id, kind: 'warning', title: 'Password changed', message: 'If this was not you, contact support immediately.' });
  res.json({ message: 'Password updated' });
}));

router.put('/pin', protect, asyncHandler(async (req, res) => {
  const u = await User.findById(req.user._id).select('+pin');
  if (!(await u.matchPin(req.body.current))) throw httpError(400, 'Current PIN is wrong');
  if (!/^\d{4}$/.test(String(req.body.next || ''))) throw httpError(400, 'New PIN must be 4 digits');
  u.pin = await bcrypt.hash(String(req.body.next), 10);
  await u.save();
  res.json({ message: 'PIN updated' });
}));

router.post('/kyc', protect, asyncHandler(async (req, res) => {
  const { pan, aadhaar } = req.body;
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/i.test(pan || '')) throw httpError(400, 'Invalid PAN (e.g. ABCDE1234F)');
  if (!/^\d{12}$/.test(aadhaar || '')) throw httpError(400, 'Aadhaar must be 12 digits');
  req.user.kyc = { status: 'pending', pan: pan.toUpperCase(), aadhaar: '********' + aadhaar.slice(-4), submittedAt: new Date() };
  await req.user.save();
  res.json({ user: clean(req.user) });
}));

module.exports = router;
