/**
 * Gallery API — CRUD with image upload
 */
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireAuth } = require('./middleware');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', 'gallery');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `gallery-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /\.(jpg|jpeg|png|gif|webp|svg)$/i;
    if (allowed.test(path.extname(file.originalname))) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

router.get('/', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const rows = db.all('SELECT * FROM gallery ORDER BY sort_order ASC');
  res.json(rows);
});

router.post('/', requireAuth, upload.single('image'), (req, res) => {
  const { category, title, description } = req.body;
  const src = req.file ? `uploads/gallery/${req.file.filename}` : (req.body.src || '');

  if (!src) return res.status(400).json({ error: 'Image is required' });

  const db = req.app.locals.db;
  const maxRow = db.get('SELECT MAX(sort_order) as m FROM gallery');
  const maxOrder = (maxRow && maxRow.m) || 0;

  const result = db.run(
    'INSERT INTO gallery (src, category, title, description, sort_order) VALUES (?, ?, ?, ?, ?)',
    [src, category || 'campus', title || '', description || '', maxOrder + 1]
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true, id: result.lastInsertRowid, src });
});

router.put('/:id', requireAuth, upload.single('image'), (req, res) => {
  const { category, title, description } = req.body;
  const db = req.app.locals.db;

  const existing = db.get('SELECT * FROM gallery WHERE id = ?', [Number(req.params.id)]);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const src = req.file ? `uploads/gallery/${req.file.filename}` : (req.body.src || existing.src);

  db.run(
    'UPDATE gallery SET src=?, category=?, title=?, description=? WHERE id=?',
    [src, category || existing.category, title || existing.title, description !== undefined ? description : existing.description, Number(req.params.id)]
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

router.delete('/:id', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const existing = db.get('SELECT src FROM gallery WHERE id = ?', [Number(req.params.id)]);
  if (existing && existing.src && existing.src.startsWith('uploads/')) {
    const filePath = path.join(__dirname, '..', existing.src);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  db.run('DELETE FROM gallery WHERE id = ?', [Number(req.params.id)]);
  db.save();
  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

// PUT /api/gallery/reorder/batch
router.put('/reorder/batch', requireAuth, (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order)) return res.status(400).json({ error: 'Order array required' });

  const db = req.app.locals.db;
  for (const item of order) {
    db.run('UPDATE gallery SET sort_order = ? WHERE id = ?', [item.sort_order, item.id]);
  }
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

module.exports = router;
