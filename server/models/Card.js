const mongoose = require('mongoose');
module.exports = mongoose.model('Card', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  type: { type: String, enum: ['debit', 'credit'], required: true },
  network: { type: String, enum: ['VISA', 'MASTERCARD', 'RUPAY'], default: 'VISA' },
  number: { type: String, required: true },
  holder: String,
  expiry: String,
  cvv: String,
  limit: { type: Number, default: 50000 },
  status: { type: String, enum: ['active', 'blocked'], default: 'active' },
  online: { type: Boolean, default: true },
  international: { type: Boolean, default: false },
}, { timestamps: true }));
