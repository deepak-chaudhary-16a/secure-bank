const mongoose = require('mongoose');
module.exports = mongoose.model('Account', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  accountNumber: { type: String, unique: true, required: true },
  type: { type: String, enum: ['savings', 'current'], default: 'savings' },
  ifsc: { type: String, default: 'SECURE0001001' },
  branch: { type: String, default: 'Secure Bank Main Branch, Mumbai' },
  balance: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['active', 'frozen'], default: 'active' },
}, { timestamps: true }));
