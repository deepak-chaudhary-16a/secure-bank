const router = require('express').Router();
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Card = require('../models/Card');
const Loan = require('../models/Loan');
const FixedDeposit = require('../models/FixedDeposit');
const Notification = require('../models/Notification');
const Beneficiary = require('../models/Beneficiary');
const { protect } = require('../middleware/auth');
const { asyncHandler, r2 } = require('../utils/helpers');

router.use(protect);

// GET /api/account/summary  → everything the dashboard needs in one call
router.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const uid = req.user._id;
    const now = new Date();
    const since6 = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const since30 = new Date(Date.now() - 30 * 864e5);

    const [txns, cards, loans, fds, unread, recent, bens] = await Promise.all([
      Transaction.find({ user: uid, createdAt: { $gte: since6 } }).lean(),
      Card.countDocuments({ user: uid, status: { $ne: 'blocked' } }),
      Loan.find({ user: uid, status: 'approved' }).lean(),
      FixedDeposit.find({ user: uid, status: 'active' }).lean(),
      Notification.countDocuments({ user: uid, read: false }),
      Transaction.find({ user: uid }).sort({ createdAt: -1 }).limit(6).lean(),
      Beneficiary.find({ user: uid }).sort({ favorite: -1, createdAt: -1 }).limit(8).lean(),
    ]);

    // monthly income / expense for the last 6 months
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleString('en-IN', { month: 'short' }),
        income: 0,
        expense: 0,
      });
    }
    txns.forEach((t) => {
      const d = new Date(t.createdAt);
      const m = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (!m) return;
      if (t.type === 'credit') m.income += t.amount;
      else m.expense += t.amount;
    });
    months.forEach((m) => {
      m.income = r2(m.income);
      m.expense = r2(m.expense);
    });

    // last-30-days spending by category
    const catMap = {};
    let income30 = 0;
    let expense30 = 0;
    txns.filter((t) => new Date(t.createdAt) >= since30).forEach((t) => {
      if (t.type === 'debit') {
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
        expense30 += t.amount;
      } else income30 += t.amount;
    });
    const categories = Object.entries(catMap)
      .map(([name, value]) => ({ name, value: r2(value) }))
      .sort((a, b) => b.value - a.value);

    // daily limit used today
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const usedToday = txns
      .filter((t) => t.type === 'debit' && t.category === 'transfer' && new Date(t.createdAt) >= start)
      .reduce((s, t) => s + t.amount, 0);

    res.json({
      balance: req.user.balance,
      income30: r2(income30),
      expense30: r2(expense30),
      months,
      categories,
      cards,
      activeLoans: loans.length,
      loanOutstanding: r2(loans.reduce((s, l) => s + l.outstanding, 0)),
      fdCount: fds.length,
      fdInvested: r2(fds.reduce((s, f) => s + f.principal, 0)),
      unread,
      recent,
      beneficiaries: bens,
      dailyLimit: req.user.dailyLimit,
      usedToday: r2(usedToday),
    });
  })
);

// GET /api/account/lookup?q=<accountNumber or upi>   → resolve a Secure Bank payee name
router.get(
  '/lookup',
  asyncHandler(async (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (q.length < 5) return res.json({ found: false });
    const u = await User.findOne({ $or: [{ accountNumber: q }, { upiId: q }], status: 'active' }).select('name accountNumber ifsc upiId');
    if (!u || u._id.equals(req.user._id)) return res.json({ found: false });
    res.json({ found: true, name: u.name, accountNumber: u.accountNumber, ifsc: u.ifsc, upiId: u.upiId });
  })
);

module.exports = router;
