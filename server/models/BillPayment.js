const mongoose = require('mongoose');

const billSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, required: true },
    provider: { type: String, required: true },
    consumerNumber: { type: String, required: true },
    amount: { type: Number, required: true },
    reference: { type: String, required: true },
    status: { type: String, default: 'success' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BillPayment', billSchema);
