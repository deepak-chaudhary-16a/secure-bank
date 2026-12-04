const mongoose = require('mongoose');
module.exports = mongoose.model('Transaction', new mongoose.Schema({
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['credit', 'debit'], required: true },
  category: { type: String, enum: ['deposit', 'withdraw', 'transfer', 'bill', 'loan', 'emi', 'fd', 'interest', 'refund'], required: true },
  amount: { type: Number, required: true, min: 0.01 },
  balanceAfter: Number,
  description: String,
  counterparty: { name: String, accountNumber: String },
  reference: { type: String, index: true },
  meta: mongoose.Schema.Types.Mixed,
}, { timestamps: true }));
