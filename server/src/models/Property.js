const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    type: { type: String, enum: ['pg', 'hostel', 'apartment', 'studio', 'room'], required: true },
    description: { type: String },
    rent: { type: Number, required: true },
    bedrooms: { type: String },
    gender: { type: String, enum: ['any', 'girls', 'boys'], default: 'any' },

    // ✅ ADD THESE
    totalSeats: { type: Number, required: true, min: 1 },
    availableSeats: { type: Number, required: true, min: 0 },

    address: { type: String, required: true },
    city: { type: String },
    pincode: { type: String },
    amenities: [{ type: String }],
    contactName: { type: String },
    contactPhone: { type: String },
    images: [{ type: String }],
    status: { type: String, enum: ['active', 'pending', 'archived'], default: 'pending' },
    isShowcased: { type: Boolean, default: false },
    adEnabled: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Property', PropertySchema);
