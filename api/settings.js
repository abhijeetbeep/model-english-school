/**
 * Settings API — School configuration management
 */
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./middleware');

// GET /api/settings
router.get('/', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const rows = db.all('SELECT * FROM settings');
  const settings = {};
  for (const row of rows) {
    try { settings[row.key] = JSON.parse(row.value); } catch { settings[row.key] = row.value; }
  }
  res.json(settings);
});

// GET /api/settings/:key
router.get('/:key', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const row = db.get('SELECT value FROM settings WHERE key = ?', [req.params.key]);
  if (!row) return res.status(404).json({ error: 'Setting not found' });
  try {
    res.json(JSON.parse(row.value));
  } catch {
    res.json(row.value);
  }
});

// PUT /api/settings
router.put('/', requireAuth, (req, res) => {
  const db = req.app.locals.db;

  for (const [key, value] of Object.entries(req.body)) {
    const val = typeof value === 'string' ? value : JSON.stringify(value);
    // Check if key exists
    const existing = db.get('SELECT id FROM settings WHERE key = ?', [key]);
    if (existing) {
      db.run('UPDATE settings SET value = ? WHERE key = ?', [val, key]);
    } else {
      db.run('INSERT INTO settings (key, value) VALUES (?, ?)', [key, val]);
    }
  }

  db.save();
  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

// PUT /api/settings/:key
router.put('/:key', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const value = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

  const existing = db.get('SELECT id FROM settings WHERE key = ?', [req.params.key]);
  if (existing) {
    db.run('UPDATE settings SET value = ? WHERE key = ?', [value, req.params.key]);
  } else {
    db.run('INSERT INTO settings (key, value) VALUES (?, ?)', [req.params.key, value]);
  }

  db.save();
  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

module.exports = router;
