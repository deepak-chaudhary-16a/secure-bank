const mongoose = require('mongoose');
module.exports = mongoose.model('FixedDeposit', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  principal: { type: Number, required: true, min: 1000 },
  tenureMonths: { type: Number, required: true },
  rate: Number,
  maturityAmount: Number,
  maturityDate: Date,
  status: { type: String, enum: ['active', 'closed'], default: 'active' },
}, { timestamps: true }));
