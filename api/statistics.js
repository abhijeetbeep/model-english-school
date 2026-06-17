/**
 * Website Statistics API
 */
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireAuth } = require('./middleware');

// Configure multer for PDF brochure uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `brochure-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// GET /api/statistics - Retrieve current website statistics
router.get('/', requireAuth, (req, res) => {
  const db = req.app.locals.db;
  const row = db.get('SELECT * FROM website_statistics WHERE id = 1');
  if (!row) return res.status(404).json({ error: 'Website statistics not found' });
  
  // Return parsed object representation
  res.json({
    id: row.id,
    studentsCount: JSON.parse(row.studentsCount || '{}'),
    teachersCount: JSON.parse(row.teachersCount || '{}'),
    yearsOfExcellence: JSON.parse(row.yearsOfExcellence || '{}'),
    successRate: JSON.parse(row.successRate || '{}'),
    aboutYearsBadge: row.aboutYearsBadge,
    aboutBadgeText: row.aboutBadgeText,
    aboutTitle: row.aboutTitle,
    aboutDescription: row.aboutDescription,
    features: JSON.parse(row.features || '[]'),
    heroButtons: JSON.parse(row.heroButtons || '[]'),
    noticeBoard: JSON.parse(row.noticeBoard || '{}'),
    counterAnimation: JSON.parse(row.counterAnimation || '{}'),
    updatedAt: row.updatedAt
  });
});

// PUT /api/statistics - Update website statistics
router.put('/', requireAuth, upload.single('brochure'), (req, res) => {
  const db = req.app.locals.db;
  const existing = db.get('SELECT * FROM website_statistics WHERE id = 1');
  if (!existing) return res.status(404).json({ error: 'Website statistics settings not found' });

  const {
    studentsCount,
    teachersCount,
    yearsOfExcellence,
    successRate,
    aboutYearsBadge,
    aboutBadgeText,
    aboutTitle,
    aboutDescription,
    features,
    heroButtons,
    noticeBoard,
    counterAnimation
  } = req.body;

  let parsedButtons = [];
  if (heroButtons) {
    try {
      parsedButtons = typeof heroButtons === 'string' ? JSON.parse(heroButtons) : heroButtons;
    } catch (e) {
      return res.status(400).json({ error: 'Invalid heroButtons format' });
    }
  } else {
    parsedButtons = JSON.parse(existing.heroButtons || '[]');
  }

  // Update PDF Brochure file path if uploaded
  if (req.file) {
    const pdfPath = `uploads/${req.file.filename}`;
    
    // The brochure button is at index 2
    if (parsedButtons[2]) {
      const oldPdf = parsedButtons[2].pdfPath;
      if (oldPdf && oldPdf.startsWith('uploads/')) {
        const filePath = path.join(__dirname, '..', oldPdf);
        if (fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
          } catch (e) {
            console.error('Failed to unlink old brochure PDF:', e.message);
          }
        }
      }
      parsedButtons[2].pdfPath = pdfPath;
      parsedButtons[2].link = '/' + pdfPath;
    }
  }

  db.run(
    `UPDATE website_statistics SET
      studentsCount = ?,
      teachersCount = ?,
      yearsOfExcellence = ?,
      successRate = ?,
      aboutYearsBadge = ?,
      aboutBadgeText = ?,
      aboutTitle = ?,
      aboutDescription = ?,
      features = ?,
      heroButtons = ?,
      noticeBoard = ?,
      counterAnimation = ?,
      updatedAt = datetime('now')
     WHERE id = 1`,
    [
      studentsCount !== undefined ? studentsCount : existing.studentsCount,
      teachersCount !== undefined ? teachersCount : existing.teachersCount,
      yearsOfExcellence !== undefined ? yearsOfExcellence : existing.yearsOfExcellence,
      successRate !== undefined ? successRate : existing.successRate,
      aboutYearsBadge !== undefined ? aboutYearsBadge : existing.aboutYearsBadge,
      aboutBadgeText !== undefined ? aboutBadgeText : existing.aboutBadgeText,
      aboutTitle !== undefined ? aboutTitle : existing.aboutTitle,
      aboutDescription !== undefined ? aboutDescription : existing.aboutDescription,
      features !== undefined ? features : existing.features,
      JSON.stringify(parsedButtons),
      noticeBoard !== undefined ? noticeBoard : existing.noticeBoard,
      counterAnimation !== undefined ? counterAnimation : existing.counterAnimation
    ]
  );

  db.save();
  req.app.locals.regenerateConfig();
  res.json({ success: true });
});

module.exports = router;
