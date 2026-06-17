/**
 * Auth Routes — Login, Logout, Session, Change Password
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { requireAuth, JWT_SECRET } = require('./middleware');

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password, remember } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const db = req.app.locals.db;
  const admin = db.get('SELECT * FROM admins WHERE email = ?', [email.toLowerCase().trim()]);

  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const expiresIn = remember ? '30d' : '24h';
  const token = jwt.sign(
    { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
    JWT_SECRET,
    { expiresIn }
  );

  res.cookie('admin_token', token, {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: remember ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000
  });

  res.json({ success: true, admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role } });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie('admin_token');
  res.json({ success: true });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ admin: req.admin });
});

// PUT /api/auth/change-password
router.put('/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new passwords are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters' });
  }

  const db = req.app.locals.db;
  const admin = db.get('SELECT * FROM admins WHERE id = ?', [req.admin.id]);

  if (!bcrypt.compareSync(currentPassword, admin.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }

  const hash = bcrypt.hashSync(newPassword, 12);
  db.run('UPDATE admins SET password_hash = ? WHERE id = ?', [hash, req.admin.id]);
  db.save();

  res.json({ success: true, message: 'Password changed successfully' });
});

module.exports = router;
