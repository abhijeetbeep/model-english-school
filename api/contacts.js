/**
 * Contacts API — Contact message management
 */
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./middleware');

// GET /api/contacts — Admin: list all
router.get('/', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const rows = db.all('SELECT * FROM contacts ORDER BY created_at DESC');
  res.json(rows);
});

// POST /api/contacts — Public: submit new message (no auth)
router.post('/', (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !message) {
    return res.status(400).json({ error: 'Name and message are required' });
  }

  const db = req.app.locals.db;
  const result = db.run(
    'INSERT INTO contacts (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
    [name, email || '', phone || '', subject || '', message]
  );
  db.save();

  res.json({ success: true, id: result.lastInsertRowid, message: 'Message sent successfully!' });
});

// PUT /api/contacts/:id — Admin: update status
router.put('/:id', requireAuth, (req, res) => {
  const { status } = req.body;
  const db = req.app.locals.db;

  const existing = db.get('SELECT id FROM contacts WHERE id = ?', [Number(req.params.id)]);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.run('UPDATE contacts SET status = ? WHERE id = ?', [status || 'new', Number(req.params.id)]);
  db.save();
  res.json({ success: true });
});

// DELETE /api/contacts/:id
router.delete('/:id', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  db.run('DELETE FROM contacts WHERE id = ?', [Number(req.params.id)]);
  db.save();
  res.json({ success: true });
});

module.exports = router;
