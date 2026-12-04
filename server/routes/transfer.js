const router = require('express').Router();
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { debit, credit } = require('../utils/ledger');
const { httpError, asyncHandler, genReference } = require('../utils/helpers');

const DAILY_LIMIT = 200000;
router.use(protect);

router.post('/', asyncHandler(async (req, res) => {
  const { fromAccount, toAccountNumber, amount, pin, remark } = req.body;
  const n = Math.round(Number(amount) * 100) / 100;
  if (!Number.isFinite(n) || n <= 0) throw httpError(400, 'Enter a valid amount');
  const me = await User.findById(req.user._id).select('+pin');
  if (!(await me.matchPin(pin))) throw httpError(400, 'Incorrect transaction PIN');

  const from = await Account.findOne({ _id: fromAccount, user: req.user._id });
  if (!from) throw httpError(404, 'Source account not found');
  const to = await Account.findOne({ accountNumber: toAccountNumber }).populate('user', 'name');
  if (!to) throw httpError(404, 'Receiver account not found');
  if (String(to._id) === String(from._id)) throw httpError(400, 'Cannot transfer to the same account');

  const start = new Date(); start.setHours(0, 0, 0, 0);
  const today = await Transaction.aggregate([
    { $match: { user: req.user._id, category: 'transfer', type: 'debit', createdAt: { $gte: start } } },
    { $group: { _id: null, total: { $sum: '$amount' } } }]);
  if ((today[0]?.total || 0) + n > DAILY_LIMIT)
    throw httpError(400, `Daily transfer limit ₹${DAILY_LIMIT.toLocaleString('en-IN')} exceeded`);

  const reference = genReference();
  const note = remark ? ` • ${remark}` : '';
  const out = await debit(from._id, n, { category: 'transfer', reference, description: `Transfer to ${to.user.name}${note}`,
    counterparty: { name: to.user.name, accountNumber: to.accountNumber } });
  try {
    await credit(to._id, n, { category: 'transfer', reference, description: `Received from ${req.user.name}${note}`,
      counterparty: { name: req.user.name, accountNumber: from.accountNumber } });
  } catch (e) { // receiver failed -> automatic reversal
    await credit(from._id, n, { category: 'refund', reference, description: 'Transfer reversed' });
    throw httpError(400, 'Transfer failed, amount refunded: ' + e.message);
  }
  res.status(201).json(out);
}));

module.exports = router;
