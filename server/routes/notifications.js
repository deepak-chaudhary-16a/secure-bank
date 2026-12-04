const router = require('express').Router();
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const { asyncHandler } = require('../utils/helpers');
router.use(protect);
router.get('/', asyncHandler(async (req, res) => {
  const items = await Notification.find({ user: req.user._id }).sort('-createdAt').limit(50);
  res.json({ items, unread: await Notification.countDocuments({ user: req.user._id, read: false }) });
}));
router.patch('/read-all', asyncHandler(async (req, res) => { await Notification.updateMany({ user: req.user._id, read: false }, { read: true }); res.json({ ok: true }); }));
router.delete('/', asyncHandler(async (req, res) => { await Notification.deleteMany({ user: req.user._id }); res.json({ ok: true }); }));
module.exports = router;
