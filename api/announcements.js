/**
 * Announcements / Notices API — CRUD
 */
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./middleware');

// GET /api/announcements
router.get('/', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const rows = db.all('SELECT * FROM notices ORDER BY created_at DESC');
  res.json(rows);
});

// POST /api/announcements
router.post('/', requireAuth, (req, res) => {
  const { title, date, description, important, type, icon } = req.body;
  if (!title || !date || !description) {
    return res.status(400).json({ error: 'Title, date, and description are required' });
  }

  const db = req.app.locals.db;
  const result = db.run(
    'INSERT INTO notices (title, date, description, important, type, icon) VALUES (?, ?, ?, ?, ?, ?)',
    [title, date, description, important ? 1 : 0, type || 'announcement', icon || 'fas fa-bullhorn']
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true, id: result.lastInsertRowid });
});

// PUT /api/announcements/:id
router.put('/:id', requireAuth, (req, res) => {
  const { title, date, description, important, type, icon } = req.body;
  const db = req.app.locals.db;

  const existing = db.get('SELECT id FROM notices WHERE id = ?', [Number(req.params.id)]);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.run(
    'UPDATE notices SET title=?, date=?, description=?, important=?, type=?, icon=? WHERE id=?',
    [title, date, description, important ? 1 : 0, type || 'announcement', icon || 'fas fa-bullhorn', Number(req.params.id)]
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

// DELETE /api/announcements/:id
router.delete('/:id', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  db.run('DELETE FROM notices WHERE id = ?', [Number(req.params.id)]);
  db.save();
  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

module.exports = router;
