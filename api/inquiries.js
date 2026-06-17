/**
 * Inquiries API — Admission inquiry management
 */
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./middleware');

// GET /api/inquiries — Admin: list all
router.get('/', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const rows = db.all('SELECT * FROM inquiries ORDER BY created_at DESC');
  res.json(rows);
});

// POST /api/inquiries — Public: submit new inquiry (no auth)
router.post('/', (req, res) => {
  const { student_name, parent_name, class_applying, phone, email, message } = req.body;
  if (!student_name) {
    return res.status(400).json({ error: 'Student name is required' });
  }

  const db = req.app.locals.db;
  const result = db.run(
    'INSERT INTO inquiries (student_name, parent_name, class_applying, phone, email, message) VALUES (?, ?, ?, ?, ?, ?)',
    [student_name, parent_name || '', class_applying || '', phone || '', email || '', message || '']
  );
  db.save();

  res.json({ success: true, id: result.lastInsertRowid, message: 'Inquiry submitted successfully!' });
});

// PUT /api/inquiries/:id — Admin: update status
router.put('/:id', requireAuth, (req, res) => {
  const { status } = req.body;
  const db = req.app.locals.db;

  const existing = db.get('SELECT id FROM inquiries WHERE id = ?', [Number(req.params.id)]);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.run('UPDATE inquiries SET status = ? WHERE id = ?', [status || 'new', Number(req.params.id)]);
  db.save();
  res.json({ success: true });
});

// DELETE /api/inquiries/:id
router.delete('/:id', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  db.run('DELETE FROM inquiries WHERE id = ?', [Number(req.params.id)]);
  db.save();
  res.json({ success: true });
});

module.exports = router;
