const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const { httpError, genReference } = require('./helpers');

const money = (n) => '₹' + Number(n).toLocaleString('en-IN');

// Atomic debit: balance check + decrement happen in ONE database operation (no race condition)
async function debit(accountId, amount, d) {
  const acc = await Account.findOneAndUpdate(
    { _id: accountId, status: 'active', balance: { $gte: amount } },
    { $inc: { balance: -amount } }, { new: true });
  if (!acc) throw httpError(400, 'Insufficient balance or account is frozen');
  const txn = await Transaction.create({ account: acc._id, user: acc.user, type: 'debit', amount,
    balanceAfter: acc.balance, reference: d.reference || genReference(), ...pick(d) });
  await Notification.create({ user: acc.user, kind: 'info', title: 'Debited ' + money(amount),
    message: `${d.description || d.category} • Bal ${money(acc.balance)} • Ref ${txn.reference}` });
  return txn;
}
async function credit(accountId, amount, d) {
  const acc = await Account.findOneAndUpdate({ _id: accountId, status: 'active' },
    { $inc: { balance: amount } }, { new: true });
  if (!acc) throw httpError(400, 'Receiving account is inactive');
  const txn = await Transaction.create({ account: acc._id, user: acc.user, type: 'credit', amount,
    balanceAfter: acc.balance, reference: d.reference || genReference(), ...pick(d) });
  await Notification.create({ user: acc.user, kind: 'success', title: 'Credited ' + money(amount),
    message: `${d.description || d.category} • Bal ${money(acc.balance)} • Ref ${txn.reference}` });
  return txn;
}
const pick = ({ category, description, counterparty, meta }) => ({ category, description, counterparty, meta });
module.exports = { debit, credit, money };
