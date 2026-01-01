const mongoose = require('mongoose');

const OwnerMembershipSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    planKey: { type: String, enum: ['silver', 'gold', 'diamond'], required: true },
    cycle: { type: String, enum: ['month', 'year'], required: true },
    pricePaid: { type: Number, required: true }, // in minor units (paise)
    currency: { type: String, default: 'inr' },
    status: { type: String, enum: ['active', 'expired', 'canceled'], default: 'active', index: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true, index: true },
    provider: { type: String, default: 'stripe' },
    providerSessionId: { type: String },
    providerPaymentIntentId: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('OwnerMembership', OwnerMembershipSchema);