const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name required'], trim: true, minlength: 2 },
  email: { type: String, required: [true, 'Email required'], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  phone: { type: String, required: [true, 'Phone required'], match: [/^[6-9]\d{9}$/, 'Enter valid 10 digit mobile number'] },
  password: { type: String, required: true, minlength: 6, select: false },
  pin: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  dob: Date,
  address: { type: String, default: '' },
  blocked: { type: Boolean, default: false },
  kyc: {
    status: { type: String, enum: ['not_submitted', 'pending', 'verified', 'rejected'], default: 'not_submitted' },
    pan: String, aadhaar: String, submittedAt: Date, note: String,
  },
}, { timestamps: true });

userSchema.methods.matchPassword = function (p) { return bcrypt.compare(p, this.password); };
userSchema.methods.matchPin = function (p) { return bcrypt.compare(String(p || ''), this.pin); };
module.exports = mongoose.model('User', userSchema);
