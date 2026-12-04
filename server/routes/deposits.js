const router = require('express').Router();
const FixedDeposit = require('../models/FixedDeposit');
const Account = require('../models/Account');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { debit, credit } = require('../utils/ledger');
const { httpError, asyncHandler, fdRate, fdMaturity } = require('../utils/helpers');
router.use(protect);

router.get('/', asyncHandler(async (req, res) => res.json(await FixedDeposit.find({ user: req.user._id }).sort('-createdAt').populate('account', 'accountNumber'))));

router.post('/', asyncHandler(async (req, res) => {
  const { account, principal, tenureMonths, pin } = req.body;
  const p = Number(principal), m = Number(tenureMonths);
  if (!(p >= 1000)) throw httpError(400, 'Minimum FD amount is ₹1,000');
  if (!(m >= 3 && m <= 120)) throw httpError(400, 'Tenure must be 3 – 120 months');
  const u = await User.findById(req.user._id).select('+pin');
  if (!(await u.matchPin(pin))) throw httpError(400, 'Incorrect transaction PIN');
  const acc = await Account.findOne({ _id: account, user: req.user._id });
  if (!acc) throw httpError(404, 'Account not found');
  await debit(acc._id, p, { category: 'fd', description: `Fixed Deposit opened (${m} months)` });
  const rate = fdRate(m), d = new Date(); d.setMonth(d.getMonth() + m);
  const fd = await FixedDeposit.create({ user: req.user._id, account: acc._id, principal: p, tenureMonths: m, rate, maturityAmount: fdMaturity(p, rate, m), maturityDate: d });
  res.status(201).json(fd);
}));

router.post('/:id/close', asyncHandler(async (req, res) => {
  const fd = await FixedDeposit.findOne({ _id: req.params.id, user: req.user._id, status: 'active' });
  if (!fd) throw httpError(404, 'Active FD not found');
  let payout, note;
  if (new Date() >= fd.maturityDate) { payout = fd.maturityAmount; note = 'FD matured'; }
  else { // premature closure: 4% simple interest pro-rata, no compounding
    const years = (Date.now() - fd.createdAt.getTime()) / (365 * 864e5);
    payout = Math.round(fd.principal + fd.principal * 0.04 * years); note = 'FD closed prematurely'; }
  await credit(fd.account, payout, { category: 'interest', description: `${note} • payout` });
  fd.status = 'closed'; await fd.save();
  res.json({ fd, payout });
}));
module.exports = router;
