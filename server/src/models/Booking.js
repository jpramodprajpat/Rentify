const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, unique: true, index: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    bookingType: { type: String, enum: ['viewing', 'hold', 'confirmed'], default: 'viewing' },
    leaseStart: { type: Date },
    leaseEnd: { type: Date },
    amountPaid: { type: Number, default: 0 },
    depositAmount: { type: Number, default: 0 },
    status: { type: String, enum: ['Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled'], default: 'Pending' },
    paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Refunded'], default: 'Pending' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', BookingSchema);