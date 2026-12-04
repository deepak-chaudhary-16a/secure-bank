const router = require('express').Router();
const User = require('../models/User');
const Account = require('../models/Account');
const { protect } = require('../middleware/auth');
const { debit } = require('../utils/ledger');
const { httpError, asyncHandler } = require('../utils/helpers');
router.use(protect);

const BILLERS = [
  { id: 'electricity', name: 'Electricity', icon: 'bolt', hint: 'Consumer number' },
  { id: 'mobile', name: 'Mobile Recharge', icon: 'phone', hint: '10 digit mobile number' },
  { id: 'dth', name: 'DTH / Cable TV', icon: 'tv', hint: 'Subscriber ID' },
  { id: 'water', name: 'Water', icon: 'drop', hint: 'Connection ID' },
  { id: 'gas', name: 'Piped Gas', icon: 'flame', hint: 'Customer ID' },
  { id: 'broadband', name: 'Broadband', icon: 'wifi', hint: 'Account / phone number' },
  { id: 'insurance', name: 'Insurance Premium', icon: 'shield', hint: 'Policy number' },
  { id: 'fastag', name: 'FASTag', icon: 'car', hint: 'Vehicle number' },
];
router.get('/billers', (req, res) => res.json(BILLERS));

router.post('/pay', asyncHandler(async (req, res) => {
  const { biller, consumer, amount, account, pin } = req.body;
  const b = BILLERS.find((x) => x.id === biller);
  if (!b) throw httpError(400, 'Unknown biller');
  if (!consumer || String(consumer).length < 4) throw httpError(400, 'Enter valid ' + b.hint);
  const n = Number(amount);
  if (!(n >= 1 && n <= 100000)) throw httpError(400, 'Amount must be ₹1 – ₹1,00,000');
  const u = await User.findById(req.user._id).select('+pin');
  if (!(await u.matchPin(pin))) throw httpError(400, 'Incorrect transaction PIN');
  const acc = await Account.findOne({ _id: account, user: req.user._id });
  if (!acc) throw httpError(404, 'Account not found');
  const t = await debit(acc._id, n, { category: 'bill', description: `${b.name} bill • ${consumer}`, meta: { biller: b.id } });
  res.status(201).json(t);
}));
module.exports = router;
