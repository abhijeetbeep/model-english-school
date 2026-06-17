/**
 * Facilities API — CRUD with image upload
 */
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireAuth } = require('./middleware');

// Configure multer for facility image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', 'facilities');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `facility-${Date.now()}${ext}`);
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

// GET /api/facilities - Get all facilities for admin panel
router.get('/', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const rows = db.all('SELECT * FROM facilities ORDER BY displayOrder ASC');
  res.json(rows);
});

// POST /api/facilities - Add new facility
router.post('/', requireAuth, upload.single('image'), (req, res) => {
  const { title, description, icon, status } = req.body;
  const image = req.file ? `uploads/facilities/${req.file.filename}` : (req.body.image || '');

  if (!title) return res.status(400).json({ error: 'Facility title is required' });

  const db = req.app.locals.db;
  const maxRow = db.get('SELECT MAX(displayOrder) as m FROM facilities');
  const maxOrder = (maxRow && maxRow.m) || 0;

  const result = db.run(
    'INSERT INTO facilities (title, description, icon, image, displayOrder, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, datetime("now"), datetime("now"))',
    [title, description || '', icon || '', image, maxOrder + 1, status || 'active']
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true, id: result.lastInsertRowid, image });
});

// PUT /api/facilities/:id - Edit facility
router.put('/:id', requireAuth, upload.single('image'), (req, res) => {
  const { title, description, icon, status, displayOrder } = req.body;
  const db = req.app.locals.db;

  const existing = db.get('SELECT * FROM facilities WHERE id = ?', [Number(req.params.id)]);
  if (!existing) return res.status(404).json({ error: 'Facility not found' });

  const image = req.file ? `uploads/facilities/${req.file.filename}` : (req.body.image !== undefined ? req.body.image : existing.image);

  db.run(
    `UPDATE facilities 
     SET title = ?, description = ?, icon = ?, image = ?, displayOrder = ?, status = ?, updatedAt = datetime("now") 
     WHERE id = ?`,
    [
      title || existing.title,
      description !== undefined ? description : existing.description,
      icon !== undefined ? icon : existing.icon,
      image,
      displayOrder !== undefined ? Number(displayOrder) : existing.displayOrder,
      status || existing.status,
      Number(req.params.id)
    ]
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

// DELETE /api/facilities/:id - Delete facility
router.delete('/:id', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const existing = db.get('SELECT image FROM facilities WHERE id = ?', [Number(req.params.id)]);
  if (existing && existing.image && existing.image.startsWith('uploads/')) {
    const filePath = path.join(__dirname, '..', existing.image);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (e) {
        console.error(`Failed to delete file ${filePath}:`, e.message);
      }
    }
  }
  db.run('DELETE FROM facilities WHERE id = ?', [Number(req.params.id)]);
  db.save();
  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

// PUT /api/facilities/reorder/batch - Reorder facilities in batch
router.put('/reorder/batch', requireAuth, (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order)) return res.status(400).json({ error: 'Order array required' });

  const db = req.app.locals.db;
  for (const item of order) {
    db.run('UPDATE facilities SET displayOrder = ? WHERE id = ?', [item.displayOrder, item.id]);
  }
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

module.exports = router;
