/**
 * Faculty API — CRUD with sort ordering
 */
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./middleware');

router.get('/', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const rows = db.all('SELECT * FROM faculty ORDER BY sort_order ASC');
  res.json(rows);
});

router.post('/', requireAuth, (req, res) => {
  const { name, designation, qualification, department, image, featured, description } = req.body;
  if (!name || !designation) {
    return res.status(400).json({ error: 'Name and designation are required' });
  }

  const db = req.app.locals.db;
  const maxRow = db.get('SELECT MAX(sort_order) as m FROM faculty');
  const maxOrder = (maxRow && maxRow.m) || 0;

  const result = db.run(
    'INSERT INTO faculty (name, designation, qualification, department, image, featured, description, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [name, designation, qualification || '', department || '', image || '', featured ? 1 : 0, description || '', maxOrder + 1]
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true, id: result.lastInsertRowid });
});

router.put('/:id', requireAuth, (req, res) => {
  const { name, designation, qualification, department, image, featured, description } = req.body;
  const db = req.app.locals.db;

  const existing = db.get('SELECT id FROM faculty WHERE id = ?', [Number(req.params.id)]);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.run(
    'UPDATE faculty SET name=?, designation=?, qualification=?, department=?, image=?, featured=?, description=? WHERE id=?',
    [name, designation, qualification || '', department || '', image || '', featured ? 1 : 0, description || '', Number(req.params.id)]
  );
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

router.delete('/:id', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  db.run('DELETE FROM faculty WHERE id = ?', [Number(req.params.id)]);
  db.save();
  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

// PUT /api/faculty/reorder/batch
router.put('/reorder/batch', requireAuth, (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order)) return res.status(400).json({ error: 'Order array required' });

  const db = req.app.locals.db;
  for (const item of order) {
    db.run('UPDATE faculty SET sort_order = ? WHERE id = ?', [item.sort_order, item.id]);
  }
  db.save();

  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

module.exports = router;
