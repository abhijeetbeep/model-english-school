/**
 * Toppers API — CRUD for Class 10 & Class 12 toppers
 */
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./middleware');

/* ── Class 10 ───────────────────────────────────────────── */

router.get('/class10', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const rows = db.all('SELECT * FROM toppers_10 ORDER BY year DESC, percentage DESC');
  res.json(rows);
});

router.post('/class10', requireAuth, (req, res) => {
  const { year, name, percentage, rank, note, image } = req.body;
  if (!year || !name || percentage == null || !rank) {
    return res.status(400).json({ error: 'Year, name, percentage, and rank are required' });
  }

  const db = req.app.locals.db;
  const result = db.run(
    'INSERT INTO toppers_10 (year, name, percentage, rank, note, image) VALUES (?, ?, ?, ?, ?, ?)',
    [year, name, percentage, rank, note || '', image || '']
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true, id: result.lastInsertRowid });
});

router.put('/class10/:id', requireAuth, (req, res) => {
  const { year, name, percentage, rank, note, image } = req.body;
  const db = req.app.locals.db;

  const existing = db.get('SELECT id FROM toppers_10 WHERE id = ?', [Number(req.params.id)]);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.run(
    'UPDATE toppers_10 SET year=?, name=?, percentage=?, rank=?, note=?, image=? WHERE id=?',
    [year, name, percentage, rank, note || '', image || '', Number(req.params.id)]
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

router.delete('/class10/:id', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  db.run('DELETE FROM toppers_10 WHERE id = ?', [Number(req.params.id)]);
  db.save();
  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

/* ── Class 12 ───────────────────────────────────────────── */

router.get('/class12', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const rows = db.all('SELECT * FROM toppers_12 ORDER BY year DESC, percentage DESC');
  res.json(rows);
});

router.post('/class12', requireAuth, (req, res) => {
  const { year, name, stream, percentage, achievement, image } = req.body;
  if (!year || !name || !stream || percentage == null) {
    return res.status(400).json({ error: 'Year, name, stream, and percentage are required' });
  }

  const db = req.app.locals.db;
  const result = db.run(
    'INSERT INTO toppers_12 (year, name, stream, percentage, achievement, image) VALUES (?, ?, ?, ?, ?, ?)',
    [year, name, stream, percentage, achievement || '', image || '']
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true, id: result.lastInsertRowid });
});

router.put('/class12/:id', requireAuth, (req, res) => {
  const { year, name, stream, percentage, achievement, image } = req.body;
  const db = req.app.locals.db;

  const existing = db.get('SELECT id FROM toppers_12 WHERE id = ?', [Number(req.params.id)]);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.run(
    'UPDATE toppers_12 SET year=?, name=?, stream=?, percentage=?, achievement=?, image=? WHERE id=?',
    [year, name, stream, percentage, achievement || '', image || '', Number(req.params.id)]
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

router.delete('/class12/:id', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  db.run('DELETE FROM toppers_12 WHERE id = ?', [Number(req.params.id)]);
  db.save();
  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

module.exports = router;
