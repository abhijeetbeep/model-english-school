/**
 * ============================================================
 *  Server — Model English Higher Secondary School CMS
 *  Uses sql.js (pure JavaScript SQLite, no native compilation)
 * ============================================================
 */
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const initSqlJs = require('sql.js');
const bcrypt = require('bcryptjs');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

/* ── Middleware ──────────────────────────────────────────── */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* ── Directories ────────────────────────────────────────── */
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const uploadsGallery = path.join(uploadsDir, 'gallery');
if (!fs.existsSync(uploadsGallery)) fs.mkdirSync(uploadsGallery, { recursive: true });

const DB_PATH = path.join(dataDir, 'school.db');

/* ── sql.js wrapper to mimic better-sqlite3 API ─────────── */
class DB {
  constructor(sqlDb) {
    this._db = sqlDb;
  }

  run(sql, params = []) {
    this._db.run(sql, params);
    return { lastInsertRowid: this._db.exec("SELECT last_insert_rowid()")[0]?.values[0]?.[0] || 0 };
  }

  get(sql, params = []) {
    const stmt = this._db.prepare(sql);
    stmt.bind(params);
    if (stmt.step()) {
      const cols = stmt.getColumnNames();
      const vals = stmt.get();
      stmt.free();
      const row = {};
      cols.forEach((c, i) => row[c] = vals[i]);
      return row;
    }
    stmt.free();
    return undefined;
  }

  all(sql, params = []) {
    const stmt = this._db.prepare(sql);
    stmt.bind(params);
    const rows = [];
    const cols = stmt.getColumnNames();
    while (stmt.step()) {
      const vals = stmt.get();
      const row = {};
      cols.forEach((c, i) => row[c] = vals[i]);
      rows.push(row);
    }
    stmt.free();
    return rows;
  }

  exec(sql) {
    this._db.run(sql);
  }

  save() {
    const data = this._db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

/* ── Startup ────────────────────────────────────────────── */
async function startServer() {
  const SQL = await initSqlJs();

  // Load or create database
  let sqlDb;
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    sqlDb = new SQL.Database(fileBuffer);
  } else {
    sqlDb = new SQL.Database();
  }

  const db = new DB(sqlDb);

  /* ── Create Tables ────────────────────────────────────── */
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT 'Admin',
      role TEXT NOT NULL DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      description TEXT NOT NULL,
      important INTEGER DEFAULT 0,
      type TEXT DEFAULT 'announcement',
      icon TEXT DEFAULT 'fas fa-bullhorn',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS toppers_10 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year TEXT NOT NULL,
      name TEXT NOT NULL,
      percentage REAL NOT NULL,
      rank TEXT NOT NULL,
      note TEXT DEFAULT '',
      image TEXT DEFAULT ''
    )
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS toppers_12 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year TEXT NOT NULL,
      name TEXT NOT NULL,
      stream TEXT NOT NULL,
      percentage REAL NOT NULL,
      achievement TEXT DEFAULT '',
      image TEXT DEFAULT ''
    )
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS faculty (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      designation TEXT NOT NULL,
      qualification TEXT DEFAULT '',
      department TEXT DEFAULT '',
      image TEXT DEFAULT '',
      featured INTEGER DEFAULT 0,
      description TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0
    )
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      src TEXT NOT NULL,
      category TEXT DEFAULT 'campus',
      title TEXT DEFAULT '',
      description TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  try { db.exec("ALTER TABLE gallery ADD COLUMN description TEXT DEFAULT ''"); } catch (e) {}
  try { db.exec("ALTER TABLE gallery ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP"); } catch (e) {}
  try { db.exec("UPDATE gallery SET category = 'event' WHERE category = 'events'"); } catch (e) {}
  db.exec(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_name TEXT NOT NULL,
      parent_name TEXT DEFAULT '',
      class_applying TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      email TEXT DEFAULT '',
      message TEXT DEFAULT '',
      status TEXT DEFAULT 'new',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      subject TEXT DEFAULT '',
      message TEXT DEFAULT '',
      status TEXT DEFAULT 'new',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      value TEXT NOT NULL DEFAULT '{}'
    )
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS facilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      icon TEXT DEFAULT '',
      image TEXT DEFAULT '',
      displayOrder INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS website_statistics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentsCount TEXT,
      teachersCount TEXT,
      yearsOfExcellence TEXT,
      successRate TEXT,
      aboutYearsBadge TEXT,
      aboutBadgeText TEXT,
      aboutTitle TEXT,
      aboutDescription TEXT,
      features TEXT,
      heroButtons TEXT,
      noticeBoard TEXT,
      counterAnimation TEXT,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.save();

  /* ── Seed Default Admin ─────────────────────────────── */
  const existingAdmin = db.get('SELECT id FROM admins LIMIT 1');
  if (!existingAdmin) {
    const hash = bcrypt.hashSync('Admin@123', 12);
    db.run('INSERT INTO admins (email, password_hash, name) VALUES (?, ?, ?)',
      ['admin@mehss.edu.in', hash, 'Administrator']);
    db.save();
    console.log('✅ Default admin created: admin@mehss.edu.in / Admin@123');
  }

  /* ── Seed Data from config.js ─────────────────────── */
  function seedFromConfig() {
    const noticeCount = db.get('SELECT COUNT(*) as c FROM notices');
    if (noticeCount && noticeCount.c > 0) return;

    console.log('📦 Seeding database from config.js...');

    const configPath = path.join(__dirname, 'config.js');
    if (!fs.existsSync(configPath)) return;

    const configText = fs.readFileSync(configPath, 'utf-8');
    let SITE_CONFIG;
    try {
      const wrapped = configText + '\n;SITE_CONFIG;';
      SITE_CONFIG = eval(wrapped);
    } catch (e) {
      console.log('⚠️ Could not parse config.js for seeding:', e.message);
      return;
    }

    if (SITE_CONFIG.notices) {
      for (const n of SITE_CONFIG.notices) {
        db.run('INSERT INTO notices (title, date, description, important, type, icon) VALUES (?, ?, ?, ?, ?, ?)',
          [n.title, n.date, n.description, n.important ? 1 : 0, n.type || 'announcement', n.icon || 'fas fa-bullhorn']);
      }
    }

    if (SITE_CONFIG.events) {
      for (const e of SITE_CONFIG.events) {
        db.run('INSERT INTO notices (title, date, description, important, type, icon) VALUES (?, ?, ?, ?, ?, ?)',
          [e.title, e.date, e.description, 0, e.type || 'upcoming', e.icon || 'fas fa-calendar']);
      }
    }

    if (SITE_CONFIG.toppersClass10) {
      for (const [year, toppers] of Object.entries(SITE_CONFIG.toppersClass10)) {
        for (const t of toppers) {
          db.run('INSERT INTO toppers_10 (year, name, percentage, rank, note, image) VALUES (?, ?, ?, ?, ?, ?)',
            [year, t.name, t.percentage, t.rank, t.note || '', t.image || '']);
        }
      }
    }

    if (SITE_CONFIG.toppersClass12) {
      for (const [year, toppers] of Object.entries(SITE_CONFIG.toppersClass12)) {
        for (const t of toppers) {
          db.run('INSERT INTO toppers_12 (year, name, stream, percentage, achievement, image) VALUES (?, ?, ?, ?, ?, ?)',
            [year, t.name, t.stream || '', t.percentage, t.achievement || '', t.image || '']);
        }
      }
    }

    if (SITE_CONFIG.faculty) {
      SITE_CONFIG.faculty.forEach((f, i) => {
        db.run('INSERT INTO faculty (name, designation, qualification, department, image, featured, description, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [f.name, f.designation, f.qualification || '', f.department || '', f.image || '', f.featured ? 1 : 0, f.description || '', i]);
      });
    }

    if (SITE_CONFIG.gallery) {
      SITE_CONFIG.gallery.forEach((g, i) => {
        let cat = g.category || 'campus';
        if (cat === 'events') cat = 'event';
        db.run('INSERT INTO gallery (src, category, title, description, sort_order) VALUES (?, ?, ?, ?, ?)',
          [g.src, cat, g.title || '', g.description || '', i]);
      });
    }

    const settingsKeys = ['school', 'stats', 'about', 'history', 'academics', 'facilities', 'achievements', 'admissions', 'testimonials', 'faq', 'navigation'];
    for (const key of settingsKeys) {
      if (SITE_CONFIG[key]) {
        db.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, JSON.stringify(SITE_CONFIG[key])]);
      }
    }

    db.save();
    console.log('✅ Database seeded from config.js');
  }

  seedFromConfig();

  function seedFacilities() {
    const count = db.get('SELECT COUNT(*) as c FROM facilities');
    if (count && count.c > 0) return;

    console.log('📦 Seeding default facilities...');
    const defaultFacilities = [
      { title: 'Smart Classrooms', description: 'Interactive digital boards, projectors, and multimedia-enabled learning spaces for engaging education.', icon: 'fas fa-desktop', image: 'images/classroom.png' },
      { title: 'Computer Lab', description: 'State-of-the-art computer laboratory with latest hardware and software for digital literacy.', icon: 'fas fa-laptop-code', image: 'images/computer-lab.png' },
      { title: 'Science Laboratory', description: 'Well-equipped Physics, Chemistry, and Biology labs for hands-on experimental learning.', icon: 'fas fa-microscope', image: 'images/science-lab.png' },
      { title: 'Library', description: 'Extensive collection of books, journals, and digital resources in a peaceful reading environment.', icon: 'fas fa-book', image: 'images/library.png' },
      { title: 'Sports Ground', description: 'Spacious sports facilities including cricket, football, basketball, and athletics tracks.', icon: 'fas fa-futbol', image: 'images/sports.png' },
      { title: 'Activity Rooms', description: 'Dedicated spaces for art, music, dance, and other co-curricular activities.', icon: 'fas fa-music', image: 'images/activity.png' },
      { title: 'Transportation', description: 'Fleet of GPS-enabled buses covering all major routes for safe student transportation.', icon: 'fas fa-bus', image: 'images/transport.png' },
      { title: 'CCTV Security', description: '24/7 CCTV surveillance ensuring safety and security of all students and staff.', icon: 'fas fa-shield-alt', image: 'images/security.png' }
    ];

    defaultFacilities.forEach((f, i) => {
      db.run('INSERT INTO facilities (title, description, icon, image, displayOrder, status) VALUES (?, ?, ?, ?, ?, ?)',
        [f.title, f.description, f.icon, f.image, i + 1, 'active']);
    });
    db.save();
    console.log('✅ Facilities seeded');
  }

  seedFacilities();

  function seedWebsiteStatistics() {
    const count = db.get('SELECT COUNT(*) as c FROM website_statistics');
    if (count && count.c > 0) return;

    console.log('📦 Seeding default website statistics...');
    const defaultStats = {
      studentsCount: JSON.stringify({ value: '500+', enabled: true, animate: true }),
      teachersCount: JSON.stringify({ value: '25+', enabled: true, animate: true }),
      yearsOfExcellence: JSON.stringify({ value: '15+', enabled: true, animate: true }),
      successRate: JSON.stringify({ value: '99%', enabled: true, animate: true }),
      aboutYearsBadge: '15+',
      aboutBadgeText: 'YEARS',
      aboutTitle: 'Welcome to <span>MEHSS</span>',
      aboutDescription: 'Model English Higher Secondary School is committed to providing quality education and holistic development to students. We focus on academic excellence, character building, and preparing students for future success. Established in 2010, our school has grown into one of the most reputed educational institutions in Chopna , Betul (MP).',
      features: JSON.stringify([
        'Experienced Faculty',
        'Modern Infrastructure',
        'Holistic Development',
        'Safe & Secure Campus'
      ]),
      heroButtons: JSON.stringify([
        { text: 'Admission Open', link: '#admissions', icon: 'fas fa-file-alt', enabled: true },
        { text: 'Contact Us', link: '#contact', icon: 'fas fa-phone-alt', enabled: true },
        { text: 'Download Brochure', link: '#', icon: 'fas fa-download', enabled: true, pdfPath: '' }
      ]),
      noticeBoard: JSON.stringify({
        title: 'School Updates',
        btnText: 'View All Notices',
        btnLink: '#announcements',
        items: [
          { date: 'July 5, 2026', title: 'Parent-Teacher Meeting', pinned: true },
          { date: 'May 05, 2026', title: 'Admission Open 2026-27', pinned: false }
        ]
      }),
      counterAnimation: JSON.stringify({ mode: 'animated', duration: 2000, speed: 100 })
    };

    db.run(
      `INSERT INTO website_statistics (
        id, studentsCount, teachersCount, yearsOfExcellence, successRate,
        aboutYearsBadge, aboutBadgeText, aboutTitle, aboutDescription,
        features, heroButtons, noticeBoard, counterAnimation
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        defaultStats.studentsCount,
        defaultStats.teachersCount,
        defaultStats.yearsOfExcellence,
        defaultStats.successRate,
        defaultStats.aboutYearsBadge,
        defaultStats.aboutBadgeText,
        defaultStats.aboutTitle,
        defaultStats.aboutDescription,
        defaultStats.features,
        defaultStats.heroButtons,
        defaultStats.noticeBoard,
        defaultStats.counterAnimation
      ]
    );
    db.save();
    console.log('✅ Website statistics seeded');
  }

  seedWebsiteStatistics();

  /* ── Config Generator ─────────────────────────────── */
  function regenerateConfig() {
    const config = {};

    const settingsRows = db.all('SELECT key, value FROM settings');
    for (const row of settingsRows) {
      try { config[row.key] = JSON.parse(row.value); } catch { config[row.key] = row.value; }
    }

    const t10 = db.all('SELECT * FROM toppers_10 ORDER BY year DESC, percentage DESC');
    config.toppersClass10 = {};
    for (const t of t10) {
      if (!config.toppersClass10[t.year]) config.toppersClass10[t.year] = [];
      config.toppersClass10[t.year].push({ name: t.name, percentage: t.percentage, rank: t.rank, note: t.note, image: t.image });
    }

    const t12 = db.all('SELECT * FROM toppers_12 ORDER BY year DESC, percentage DESC');
    config.toppersClass12 = {};
    for (const t of t12) {
      if (!config.toppersClass12[t.year]) config.toppersClass12[t.year] = [];
      config.toppersClass12[t.year].push({ name: t.name, stream: t.stream, percentage: t.percentage, achievement: t.achievement, image: t.image });
    }

    config.faculty = db.all('SELECT * FROM faculty ORDER BY sort_order ASC').map(f => ({
      name: f.name, designation: f.designation, qualification: f.qualification,
      department: f.department, image: f.image, featured: !!f.featured, description: f.description
    }));

    config.gallery = db.all('SELECT * FROM gallery ORDER BY sort_order ASC').map(g => ({
      src: g.src, category: g.category, title: g.title, description: g.description || '', created_at: g.created_at
    }));

    config.facilities = db.all('SELECT * FROM facilities WHERE status = \'active\' ORDER BY displayOrder ASC').map(f => ({
      title: f.title, description: f.description, icon: f.icon, image: f.image
    }));

    const rawStats = db.get('SELECT * FROM website_statistics WHERE id = 1');
    if (rawStats) {
      config.websiteStats = {
        studentsCount: JSON.parse(rawStats.studentsCount || '{}'),
        teachersCount: JSON.parse(rawStats.teachersCount || '{}'),
        yearsOfExcellence: JSON.parse(rawStats.yearsOfExcellence || '{}'),
        successRate: JSON.parse(rawStats.successRate || '{}'),
        aboutYearsBadge: rawStats.aboutYearsBadge || '15+',
        aboutBadgeText: rawStats.aboutBadgeText || 'YEARS',
        aboutTitle: rawStats.aboutTitle || '',
        aboutDescription: rawStats.aboutDescription || '',
        features: JSON.parse(rawStats.features || '[]'),
        heroButtons: JSON.parse(rawStats.heroButtons || '[]'),
        noticeBoard: JSON.parse(rawStats.noticeBoard || '{}'),
        counterAnimation: JSON.parse(rawStats.counterAnimation || '{}'),
        updatedAt: rawStats.updatedAt
      };
    } else {
      config.websiteStats = {};
    }

    // Backwards compatibility
    if (config.websiteStats) {
      const ws = config.websiteStats;
      config.stats = [];
      if (ws.studentsCount?.enabled) {
        const numMatch = ws.studentsCount.value.match(/^(\d+)(.*)$/);
        config.stats.push({ number: numMatch ? parseInt(numMatch[1]) : 500, suffix: numMatch ? numMatch[2] : '+', label: 'Students', icon: 'fas fa-user-graduate' });
      }
      if (ws.teachersCount?.enabled) {
        const numMatch = ws.teachersCount.value.match(/^(\d+)(.*)$/);
        config.stats.push({ number: numMatch ? parseInt(numMatch[1]) : 25, suffix: numMatch ? numMatch[2] : '+', label: 'Teachers', icon: 'fas fa-chalkboard-teacher' });
      }
      if (ws.yearsOfExcellence?.enabled) {
        const numMatch = ws.yearsOfExcellence.value.match(/^(\d+)(.*)$/);
        config.stats.push({ number: numMatch ? parseInt(numMatch[1]) : 15, suffix: numMatch ? numMatch[2] : '+', label: 'Years of Excellence', icon: 'fas fa-award' });
      }
      if (ws.successRate?.enabled) {
        const numMatch = ws.successRate.value.match(/^(\d+)(.*)$/);
        config.stats.push({ number: numMatch ? parseInt(numMatch[1]) : 99, suffix: numMatch ? numMatch[2] : '%', label: 'Success Rate', icon: 'fas fa-chart-line' });
      }

      if (!config.about) config.about = {};
      config.about.intro = ws.aboutDescription;
    }

    const notices = db.all('SELECT * FROM notices ORDER BY created_at DESC');
    config.notices = notices.filter(n => n.type === 'announcement' || !n.type).map(n => ({
      id: 'notice-' + n.id, title: n.title, date: n.date, important: !!n.important, description: n.description
    }));
    config.events = notices.filter(n => n.type === 'upcoming' || n.type === 'past').map(n => ({
      title: n.title, date: n.date, description: n.description, type: n.type, icon: n.icon
    }));

    if (!config.images) {
      config.images = {
        hero: 'images/hero-bg.png', principal: 'images/principal.png',
        campus: 'images/campus-aerial.png', classroom: 'images/classroom.png',
        sports: 'images/sports.png', cultural: 'images/cultural.png',
        scienceLab: 'images/science-lab.png', computerLab: 'images/computer-lab.png',
        library: 'images/library.png'
      };
    }

    const output = `/*\n * Auto-generated by CMS — Do not edit manually\n * Generated: ${new Date().toISOString()}\n */\nconst SITE_CONFIG = ${JSON.stringify(config, null, 2)};\n`;
    fs.writeFileSync(path.join(__dirname, 'config.js'), output, 'utf-8');
    console.log('🔄 config.js regenerated');
  }

  // Make db and regenerateConfig available to routes
  app.locals.db = db;
  app.locals.regenerateConfig = regenerateConfig;

  /* ── API Routes ───────────────────────────────────── */
  app.use('/api/auth', require('./api/auth'));
  app.use('/api/announcements', require('./api/announcements'));
  app.use('/api/toppers', require('./api/toppers'));
  app.use('/api/faculty', require('./api/faculty'));
  app.use('/api/gallery', require('./api/gallery'));
  app.use('/api/inquiries', require('./api/inquiries'));
  app.use('/api/contacts', require('./api/contacts'));
  app.use('/api/settings', require('./api/settings'));
  app.use('/api/facilities', require('./api/facilities'));
  app.use('/api/statistics', require('./api/statistics'));

  /* ── Static Files ─────────────────────────────────── */
  app.use('/uploads', express.static(uploadsDir));
  app.use('/admin', express.static(path.join(__dirname, 'admin')));
  app.use(express.static(__dirname, { index: 'index.html', extensions: ['html'] }));
  app.get('/admin/*', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'index.html'));
  });

  /* ── Auto-save DB periodically ────────────────────── */
  setInterval(() => db.save(), 30000); // save every 30s

  /* ── Start ────────────────────────────────────────── */
  app.listen(PORT, () => {
    console.log(`\n🏫 Model English School CMS`);
    console.log(`   Public site: http://localhost:${PORT}`);
    console.log(`   Admin panel: http://localhost:${PORT}/admin/login.html`);
    console.log(`   API:         http://localhost:${PORT}/api\n`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
