const mongoose = require('mongoose');
module.exports = mongoose.model('Loan', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  type: { type: String, enum: ['personal', 'home', 'car', 'education'], required: true },
  amount: { type: Number, required: true, min: 5000 },
  tenureMonths: { type: Number, required: true, min: 3, max: 360 },
  rate: Number,
  emi: Number,
  purpose: String,
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'closed'], default: 'pending' },
  paidEmis: { type: Number, default: 0 },
  decidedAt: Date,
}, { timestamps: true }));
