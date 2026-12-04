const router = require('express').Router();
const Beneficiary = require('../models/Beneficiary');
const Account = require('../models/Account');
const { protect } = require('../middleware/auth');
const { httpError, asyncHandler } = require('../utils/helpers');
router.use(protect);

router.get('/', asyncHandler(async (req, res) => res.json(await Beneficiary.find({ user: req.user._id }).sort('-createdAt'))));
router.post('/', asyncHandler(async (req, res) => {
  const acc = await Account.findOne({ accountNumber: req.body.accountNumber }).populate('user', 'name');
  if (!acc) throw httpError(404, 'No account found with this number');
  if (String(acc.user._id) === String(req.user._id)) throw httpError(400, 'You cannot add your own account');
  const b = await Beneficiary.create({ user: req.user._id, name: acc.user.name, accountNumber: acc.accountNumber, nickname: req.body.nickname });
  res.status(201).json(b);
}));
router.delete('/:id', asyncHandler(async (req, res) => {
  await Beneficiary.deleteOne({ _id: req.params.id, user: req.user._id });
  res.json({ message: 'Removed' });
}));
module.exports = router;
