const router = require('express').Router();
const FixedDeposit = require('../models/FixedDeposit');
const { protect } = require('../middleware/auth');
const { asyncHandler, r2, addMonths, genRef, notify, checkPin, debit, credit, record } = require('../utils/helpers');

const FD_RATES = { 6: 6.5, 12: 7.1, 24: 7.3, 36: 7.5, 60: 7.0 };

// quarterly compounding
const maturity = (p, rate, months) => r2(p * Math.pow(1 + rate / 400, 4 * (months / 12)));

router.get('/rates', (req, res) => res.json({ rates: FD_RATES }));

router.use(protect);

// credit matured FDs lazily whenever the user opens the page
async function settleMatured(userId) {
  const due = await FixedDeposit.find({ user: userId, status: 'active', maturityDate: { $lte: new Date() } });
  for (const fd of due) {
    fd.status = 'matured';
    fd.closedAmount = fd.maturityAmount;
    await fd.save();
    const updated = await credit(userId, fd.maturityAmount);
    await record({
      user: userId, type: 'credit', category: 'fd', amount: fd.maturityAmount, balanceAfter: updated.balance,
      description: `FD matured (₹${fd.principal.toLocaleString('en-IN')} @ ${fd.rate}%)`, counterparty: { name: 'Secure Bank FD' }, mode: 'AUTO',
    });
    await notify(userId, 'FD matured 💰', `₹${fd.maturityAmount.toLocaleString('en-IN')} credited to your account.`, 'success');
  }
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    await settleMatured(req.user._id);
    const items = await FixedDeposit.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ items });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { amount, tenureMonths, pin } = req.body;
    const amt = r2(Number(amount));
    const months = parseInt(tenureMonths);
    if (!FD_RATES[months]) return res.status(400).json({ message: 'Choose a valid tenure (6, 12, 24, 36 or 60 months)' });
    if (!(amt >= 1000 && amt <= 5000000)) return res.status(400).json({ message: 'FD amount must be ₹1,000 – ₹50,00,000' });
    const pc = await checkPin(req.user, pin);
    if (!pc.ok) return res.status(pc.status).json({ message: pc.msg });

    const updated = await debit(req.user._id, amt);
    if (!updated) return res.status(400).json({ message: 'Insufficient balance' });

    const rate = FD_RATES[months];
    const reference = genRef();
    const fd = await FixedDeposit.create({
      user: req.user._id, principal: amt, rate, tenureMonths: months,
      maturityAmount: maturity(amt, rate, months), maturityDate: addMonths(new Date(), months), reference,
    });
    await record({
      user: req.user._id, type: 'debit', category: 'fd', amount: amt, balanceAfter: updated.balance,
      description: `Fixed Deposit opened (${months}M @ ${rate}%)`, counterparty: { name: 'Secure Bank FD' }, reference, mode: 'NOVA',
    });
    await notify(req.user._id, 'Fixed Deposit created', `₹${amt.toLocaleString('en-IN')} locked for ${months} months. Maturity: ₹${fd.maturityAmount.toLocaleString('en-IN')}.`, 'success');
    res.status(201).json({ message: 'Fixed Deposit created', item: fd, balance: updated.balance });
  })
);

// premature closure: 1% lower rate, simple interest for elapsed time
router.post(
  '/:id/break',
  asyncHandler(async (req, res) => {
    const fd = await FixedDeposit.findOne({ _id: req.params.id, user: req.user._id, status: 'active' });
    if (!fd) return res.status(404).json({ message: 'Active FD not found' });
    const pc = await checkPin(req.user, req.body.pin);
    if (!pc.ok) return res.status(pc.status).json({ message: pc.msg });

    const days = Math.max(0, (Date.now() - new Date(fd.startDate).getTime()) / 864e5);
    const penalRate = Math.max(0, fd.rate - 1);
    const interest = days < 7 ? 0 : r2((fd.principal * penalRate * (days / 365)) / 100);
    const payout = r2(fd.principal + interest);

    fd.status = 'broken';
    fd.closedAmount = payout;
    await fd.save();
    const updated = await credit(req.user._id, payout);
    await record({
      user: req.user._id, type: 'credit', category: 'fd', amount: payout, balanceAfter: updated.balance,
      description: `FD closed prematurely (interest ₹${interest.toLocaleString('en-IN')})`, counterparty: { name: 'Secure Bank FD' }, mode: 'NOVA',
    });
    await notify(req.user._id, 'FD closed', `₹${payout.toLocaleString('en-IN')} credited after premature closure.`, 'warning');
    res.json({ message: 'FD closed', payout, interest, item: fd, balance: updated.balance });
  })
);

module.exports = router;
