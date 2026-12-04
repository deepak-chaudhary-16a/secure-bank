const router = require('express').Router();
const Card = require('../models/Card');
const Account = require('../models/Account');
const { protect } = require('../middleware/auth');
const { httpError, asyncHandler, digits } = require('../utils/helpers');
router.use(protect);

router.get('/', asyncHandler(async (req, res) => res.json(await Card.find({ user: req.user._id }).sort('-createdAt').populate('account', 'accountNumber type'))));

router.post('/', asyncHandler(async (req, res) => {
  const { type, account, network } = req.body;
  const acc = await Account.findOne({ _id: account, user: req.user._id });
  if (!acc) throw httpError(404, 'Account not found');
  if (type === 'credit' && req.user.kyc.status !== 'verified') throw httpError(403, 'KYC verification required for credit card');
  if (await Card.countDocuments({ user: req.user._id }) >= 5) throw httpError(400, 'Card limit reached');
  const now = new Date();
  const card = await Card.create({ user: req.user._id, account, type: type === 'credit' ? 'credit' : 'debit',
    network: ['VISA', 'MASTERCARD', 'RUPAY'].includes(network) ? network : 'VISA',
    number: (network === 'MASTERCARD' ? '5' : network === 'RUPAY' ? '6521' : '4') + digits(network === 'RUPAY' ? 12 : 15),
    holder: req.user.name.toUpperCase(), cvv: digits(3),
    expiry: `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getFullYear() + 5).slice(2)}`,
    limit: type === 'credit' ? 150000 : 100000 });
  res.status(201).json(card);
}));

router.patch('/:id', asyncHandler(async (req, res) => {
  const card = await Card.findOne({ _id: req.params.id, user: req.user._id });
  if (!card) throw httpError(404, 'Card not found');
  for (const k of ['status', 'online', 'international']) if (req.body[k] !== undefined) card[k] = req.body[k];
  if (req.body.limit !== undefined) {
    const l = Number(req.body.limit);
    if (!(l >= 1000 && l <= 500000)) throw httpError(400, 'Limit must be ₹1,000 – ₹5,00,000');
    card.limit = l;
  }
  await card.save();
  res.json(card);
}));
module.exports = router;
