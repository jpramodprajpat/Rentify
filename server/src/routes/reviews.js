const express = require('express');
const { auth, permit } = require('../middleware/auth');
const Review = require('../models/Review');
const router = express.Router();

router.post('/', auth, permit('tenant', 'admin'), async (req, res) => {
  try {
    const { propertyId, rating, comment, toUserId, bookingId } = req.body;
    const item = await Review.create({ propertyId, rating, comment, toUserId, bookingId, fromUserId: req.user.id });
    res.status(201).json({ item });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: 'Failed to create review' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const item = await Review.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json({ item });
  } catch (e) {
    res.status(400).json({ error: 'Invalid id' });
  }
});

module.exports = router;