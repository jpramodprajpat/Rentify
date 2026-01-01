const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, index: true },
    phone: { type: String },
    subject: { type: String },
    message: { type: String },
    source: { type: String, enum: ['contact', 'import', 'other'], default: 'contact' },
    status: { type: String, enum: ['new', 'contacted', 'enrolled', 'archived'], default: 'new', index: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', StudentSchema);


