const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { auth, permit } = require('../middleware/auth');

const router = express.Router();

// Store uploads under project root so they are served by express.static(publicDir)
const uploadDir = path.resolve(__dirname, '../../../assets/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'].includes(ext) ? ext : '.jpg';
    const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`;
    cb(null, name);
  }
});

function fileFilter(req, file, cb) {
  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/svg+xml'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Only image files are allowed'));
}

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

// Upload single image
router.post('/image', auth, permit('owner', 'admin'), upload.single('image'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const urlPath = `/assets/uploads/${req.file.filename}`;
    // Absolute URL for convenience
    const absoluteUrl = `${req.protocol}://${req.get('host')}${urlPath}`;
    res.status(201).json({ url: urlPath, absoluteUrl });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: 'Failed to upload' });
  }
});

module.exports = router;