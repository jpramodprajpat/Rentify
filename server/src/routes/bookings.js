const express = require('express');
const { auth, permit } = require('../middleware/auth');
const Booking = require('../models/Booking');
const Property = require('../models/Property');
const router = express.Router();

function randomId(prefix) {
  return prefix + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}

// Create booking (tenant only)
router.post('/', auth, permit('tenant', 'admin'), async (req, res) => {
  try {
    const { propertyId, bookingType, leaseStart, leaseEnd, amountPaid = 0, depositAmount = 0 } = req.body;
    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ error: 'Property not found' });

    const bk = await Booking.create({
      bookingId: randomId('BK-'),
      tenantId: req.user.id,
      ownerId: property.ownerId,
      propertyId,
      bookingType: bookingType || 'viewing',
      leaseStart,
      leaseEnd,
      amountPaid,
      depositAmount
    });
    res.status(201).json({ item: bk });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: 'Failed to create booking' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const item = await Booking.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    // authorization check
    if (
      req.user.role !== 'admin' &&
      item.tenantId.toString() !== req.user.id &&
      item.ownerId.toString() !== req.user.id
    ) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.json({ item });
  } catch (e) {
    res.status(400).json({ error: 'Invalid id' });
  }
});

// Update booking status (owner/admin)
router.patch('/:id/status', auth, permit('owner', 'admin'), async (req, res) => {
  try {
    const item = await Booking.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    if (req.user.role !== 'admin' && item.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const { status, paymentStatus } = req.body;
    if (status) item.status = status;
    if (paymentStatus) item.paymentStatus = paymentStatus;
    await item.save();
    res.json({ item });
  } catch (e) {
    res.status(400).json({ error: 'Failed to update' });
  }
});

module.exports = router;