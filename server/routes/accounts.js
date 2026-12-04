const router = require('express').Router();
const Account = require('../models/Account');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const { debit, credit } = require('../utils/ledger');
const { httpError, asyncHandler, genAccountNumber } = require('../utils/helpers');

router.use(protect);

router.get('/', asyncHandler(async (req, res) => {
  res.json(await Account.find({ user: req.user._id }).sort('createdAt'));
}));

router.post('/', asyncHandler(async (req, res) => {
  const type = req.body.type === 'current' ? 'current' : 'savings';
  const count = await Account.countDocuments({ user: req.user._id });
  if (count >= 4) throw httpError(400, 'Maximum 4 accounts allowed');
  const acc = await Account.create({ user: req.user._id, accountNumber: genAccountNumber(), type });
  await Notification.create({ user: req.user._id, kind: 'success', title: 'New account opened', message: `${type} account ${acc.accountNumber}` });
  res.status(201).json(acc);
}));

// Resolve account number -> holder name (used by transfer screen)
router.get('/lookup/:number', asyncHandler(async (req, res) => {
  const acc = await Account.findOne({ accountNumber: req.params.number }).populate('user', 'name');
  if (!acc) throw httpError(404, 'No account found with this number');
  res.json({ accountNumber: acc.accountNumber, name: acc.user.name, ifsc: acc.ifsc });
}));

async function own(req) {
  const acc = await Account.findOne({ _id: req.params.id, user: req.user._id });
  if (!acc) throw httpError(404, 'Account not found');
  return acc;
}
const amt = (v, max = 1000000) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw httpError(400, 'Enter a valid amount');
  if (n > max) throw httpError(400, `Maximum allowed per transaction is ₹${max.toLocaleString('en-IN')}`);
  return Math.round(n * 100) / 100;
};

router.post('/:id/deposit', asyncHandler(async (req, res) => {
  const acc = await own(req);
  const t = await credit(acc._id, amt(req.body.amount, 500000), { category: 'deposit', description: req.body.note || 'Cash deposit / Add money' });
  res.json(t);
}));

router.post('/:id/withdraw', asyncHandler(async (req, res) => {
  const acc = await own(req);
  const me = await User.findById(req.user._id).select('+pin');
  if (!(await me.matchPin(req.body.pin))) throw httpError(400, 'Incorrect transaction PIN');
  const t = await debit(acc._id, amt(req.body.amount, 50000), { category: 'withdraw', description: req.body.note || 'ATM / Cash withdrawal' });
  res.json(t);
}));

router.get('/:id', asyncHandler(async (req, res) => res.json(await own(req))));

module.exports = router;
