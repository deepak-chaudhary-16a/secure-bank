const router = require('express').Router();
const User = require('../models/User');
const Account = require('../models/Account');
const Loan = require('../models/Loan');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const { protect, adminOnly } = require('../middleware/auth');
const { credit } = require('../utils/ledger');
const { httpError, asyncHandler } = require('../utils/helpers');
router.use(protect, adminOnly);

router.get('/stats', asyncHandler(async (req, res) => {
  const [users, accounts, txns, pendingLoans, pendingKyc, dep, recent] = await Promise.all([
    User.countDocuments({ role: 'user' }), Account.countDocuments(), Transaction.countDocuments(),
    Loan.countDocuments({ status: 'pending' }), User.countDocuments({ 'kyc.status': 'pending' }),
    Account.aggregate([{ $group: { _id: null, total: { $sum: '$balance' } } }]),
    Transaction.find().sort('-createdAt').limit(8).populate('user', 'name')]);
  res.json({ users, accounts, txns, pendingLoans, pendingKyc, totalDeposits: dep[0]?.total || 0, recent });
}));

router.get('/users', asyncHandler(async (req, res) => {
  const q = req.query.q ? { $or: [{ name: new RegExp(req.query.q, 'i') }, { email: new RegExp(req.query.q, 'i') }] } : {};
  res.json(await User.find({ role: 'user', ...q }).sort('-createdAt').limit(100));
}));
router.patch('/users/:id/block', asyncHandler(async (req, res) => {
  const u = await User.findOneAndUpdate({ _id: req.params.id, role: 'user' }, { blocked: !!req.body.blocked }, { new: true });
  if (!u) throw httpError(404, 'User not found'); res.json(u);
}));
router.patch('/users/:id/kyc', asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  if (!['verified', 'rejected'].includes(status)) throw httpError(400, 'Invalid status');
  const u = await User.findById(req.params.id); if (!u) throw httpError(404, 'User not found');
  u.kyc.status = status; u.kyc.note = note; await u.save();
  await Notification.create({ user: u._id, kind: status === 'verified' ? 'success' : 'alert', title: 'KYC ' + status, message: status === 'verified' ? 'You can now apply for loans and credit cards.' : (note || 'Please resubmit valid documents.') });
  res.json(u);
}));

router.get('/accounts', asyncHandler(async (req, res) => res.json(await Account.find().sort('-createdAt').limit(100).populate('user', 'name email'))));
router.patch('/accounts/:id/status', asyncHandler(async (req, res) => {
  const a = await Account.findByIdAndUpdate(req.params.id, { status: req.body.status === 'frozen' ? 'frozen' : 'active' }, { new: true });
  if (!a) throw httpError(404, 'Account not found'); res.json(a);
}));

router.get('/loans', asyncHandler(async (req, res) => res.json(await Loan.find().sort('-createdAt').limit(100).populate('user', 'name email'))));
router.patch('/loans/:id/decision', asyncHandler(async (req, res) => {
  const loan = await Loan.findById(req.params.id);
  if (!loan || loan.status !== 'pending') throw httpError(400, 'Loan is not pending');
  if (req.body.status === 'approved') {
    await credit(loan.account, loan.amount, { category: 'loan', description: `${loan.type} loan disbursed` });
    loan.status = 'approved';
  } else loan.status = 'rejected';
  loan.decidedAt = new Date(); await loan.save();
  await Notification.create({ user: loan.user, kind: loan.status === 'approved' ? 'success' : 'alert', title: `Loan ${loan.status}`, message: `Your ${loan.type} loan of ₹${loan.amount.toLocaleString('en-IN')} was ${loan.status}.` });
  res.json(loan);
}));
module.exports = router;
