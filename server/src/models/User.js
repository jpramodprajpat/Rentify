const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    firstName: { type: String, trim: true, required: true },
    lastName: { type: String, trim: true, required: true },
    email: { type: String, unique: true, required: true, lowercase: true, index: true },
    phone: { type: String },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['tenant', 'owner', 'admin'], default: 'tenant', index: true },
    isVerified: { type: Boolean, default: false },
    address: { type: String },
    avatarUrl: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);