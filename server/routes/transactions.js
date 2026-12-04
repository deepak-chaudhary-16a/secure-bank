const router = require('express').Router();
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');
const { httpError, asyncHandler } = require('../utils/helpers');

router.use(protect);

function buildFilter(req) {
  const { account, type, category, from, to, q, min, max } = req.query;
  const f = { user: req.user._id };
  if (account) f.account = account;
  if (type) f.type = type;
  if (category) f.category = category;
  if (from || to) { f.createdAt = {}; if (from) f.createdAt.$gte = new Date(from); if (to) { const d = new Date(to); d.setHours(23, 59, 59, 999); f.createdAt.$lte = d; } }
  if (min || max) { f.amount = {}; if (min) f.amount.$gte = Number(min); if (max) f.amount.$lte = Number(max); }
  if (q) f.$or = [{ description: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }, { reference: new RegExp(q, 'i') }];
  return f;
}

router.get('/', asyncHandler(async (req, res) => {
  const page = Math.max(1, +req.query.page || 1), limit = Math.min(50, +req.query.limit || 10);
  const f = buildFilter(req);
  const [items, total] = await Promise.all([
    Transaction.find(f).sort('-createdAt').skip((page - 1) * limit).limit(limit).populate('account', 'accountNumber type'),
    Transaction.countDocuments(f)]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
}));

router.get('/summary', asyncHandler(async (req, res) => {
  const uid = new mongoose.Types.ObjectId(req.user._id);
  const since = new Date(); since.setMonth(since.getMonth() - 5); since.setDate(1); since.setHours(0, 0, 0, 0);
  const monthly = await Transaction.aggregate([
    { $match: { user: uid, createdAt: { $gte: since }, category: { $nin: ['refund'] } } },
    { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' }, t: '$type' }, total: { $sum: '$amount' } } }]);
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setMonth(d.getMonth() - i);
    const y = d.getFullYear(), m = d.getMonth() + 1;
    const get = (t) => monthly.find((x) => x._id.y === y && x._id.m === m && x._id.t === t)?.total || 0;
    months.push({ label: d.toLocaleString('en-IN', { month: 'short' }), income: get('credit'), expense: get('debit') });
  }
  const m0 = new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0);
  const categories = await Transaction.aggregate([
    { $match: { user: uid, type: 'debit', createdAt: { $gte: m0 } } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } }, { $sort: { total: -1 } }]);
  res.json({ months, categories: categories.map((c) => ({ name: c._id, total: c.total })) });
}));

router.get('/export', asyncHandler(async (req, res) => {
  const items = await Transaction.find(buildFilter(req)).sort('-createdAt').limit(5000).populate('account', 'accountNumber');
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['Date', 'Reference', 'Account', 'Type', 'Category', 'Description', 'Amount', 'Balance After'].join(',')]
    .concat(items.map((t) => [t.createdAt.toISOString(), t.reference, t.account?.accountNumber, t.type, t.category, t.description, t.amount, t.balanceAfter].map(esc).join(',')));
  res.set({ 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="Secure Bank-statement.csv"' }).send(rows.join('\n'));
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const t = await Transaction.findOne({ _id: req.params.id, user: req.user._id }).populate('account', 'accountNumber type');
  if (!t) throw httpError(404, 'Transaction not found');
  res.json(t);
}));

module.exports = router;
