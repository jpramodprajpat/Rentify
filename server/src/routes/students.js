const express = require('express');
const Student = require('../models/Student');
const { auth, permit } = require('../middleware/auth');

const router = express.Router();

// Public: create student from contact form
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body || {};
    if (!name || !email) return res.status(400).json({ error: 'name and email required' });
    const item = await Student.create({ name: String(name).trim(), email: String(email).toLowerCase(), phone, subject, message, source: 'contact', status: 'new' });
    return res.status(201).json({ item });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to save' });
  }
});

// Admin: list students
router.get('/', auth, permit('admin'), async (req, res) => {
  try {
    const items = await Student.find({}).sort({ createdAt: -1 }).limit(500);
    res.json({ items });
  } catch (e) {
    res.status(500).json({ error: 'Failed to load' });
  }
});

module.exports = router;


