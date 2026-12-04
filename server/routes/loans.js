const router = require('express').Router();
const Loan = require('../models/Loan');
const Account = require('../models/Account');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const { debit } = require('../utils/ledger');
const { httpError, asyncHandler, calcEmi } = require('../utils/helpers');
router.use(protect);

const RATES = { personal: 11.5, home: 8.75, car: 9.5, education: 8.5 };
router.get('/rates', (req, res) => res.json(RATES));
router.get('/', asyncHandler(async (req, res) => res.json(await Loan.find({ user: req.user._id }).sort('-createdAt').populate('account', 'accountNumber'))));

router.post('/', asyncHandler(async (req, res) => {
  const { type, amount, tenureMonths, account, purpose } = req.body;
  if (!RATES[type]) throw httpError(400, 'Invalid loan type');
  if (req.user.kyc.status !== 'verified') throw httpError(403, 'Complete KYC verification before applying for a loan');
  const acc = await Account.findOne({ _id: account, user: req.user._id });
  if (!acc) throw httpError(404, 'Account not found');
  const open = await Loan.countDocuments({ user: req.user._id, status: { $in: ['pending', 'approved'] } });
  if (open >= 3) throw httpError(400, 'You already have 3 active/pending loans');
  const rate = RATES[type];
  const loan = await Loan.create({ user: req.user._id, account, type, amount: +amount, tenureMonths: +tenureMonths, rate, emi: calcEmi(+amount, rate, +tenureMonths), purpose });
  await Notification.create({ user: req.user._id, title: 'Loan application received', message: `${type} loan of ₹${(+amount).toLocaleString('en-IN')} is under review.` });
  res.status(201).json(loan);
}));

router.post('/:id/pay-emi', asyncHandler(async (req, res) => {
  const u = await User.findById(req.user._id).select('+pin');
  if (!(await u.matchPin(req.body.pin))) throw httpError(400, 'Incorrect transaction PIN');
  const loan = await Loan.findOne({ _id: req.params.id, user: req.user._id, status: 'approved' });
  if (!loan) throw httpError(404, 'Active loan not found');
  const t = await debit(loan.account, loan.emi, { category: 'emi', description: `EMI ${loan.paidEmis + 1}/${loan.tenureMonths} • ${loan.type} loan` });
  loan.paidEmis += 1;
  if (loan.paidEmis >= loan.tenureMonths) loan.status = 'closed';
  await loan.save();
  res.json({ loan, transaction: t });
}));
module.exports = router;
