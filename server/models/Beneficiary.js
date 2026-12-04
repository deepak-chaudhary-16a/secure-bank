const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  accountNumber: { type: String, required: true },
  nickname: { type: String, trim: true },
}, { timestamps: true });
s.index({ user: 1, accountNumber: 1 }, { unique: true });
module.exports = mongoose.model('Beneficiary', s);
