// server.js — Node.js / Express backend for the portfolio
// Run: node server.js  (after npm install)

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');       // PostgreSQL — swap for mysql2 / mongoose if needed
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

// ── Database (PostgreSQL) ───────────────────────────────────────────────────
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,  // e.g. postgresql://user:pass@host:5432/portfolio
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Create tables if they don't exist
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id        SERIAL PRIMARY KEY,
      title     VARCHAR(120) NOT NULL,
      description TEXT,
      tech      TEXT[],
      demo_url  VARCHAR(255),
      repo_url  VARCHAR(255),
      icon      VARCHAR(10),
      color     VARCHAR(20),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id        SERIAL PRIMARY KEY,
      name      VARCHAR(100) NOT NULL,
      email     VARCHAR(150) NOT NULL,
      message   TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // Seed sample projects if table is empty
  const { rowCount } = await pool.query('SELECT 1 FROM projects LIMIT 1');
  if (rowCount === 0) {
    await pool.query(`
      INSERT INTO projects (title, description, tech, demo_url, repo_url, icon, color) VALUES
      ('ShopEase', 'Full-stack e-commerce platform with real-time inventory and Stripe payments.',
       ARRAY['React','Node.js','MongoDB','Stripe'], 'https://shopease.demo', 'https://github.com/alexmorgan/shopease', '🛒', 'purple'),
      ('ChatSync', 'Real-time group chat with WebSockets, message history, and end-to-end encryption.',
       ARRAY['Next.js','Socket.io','PostgreSQL'], 'https://chatsync.demo', 'https://github.com/alexmorgan/chatsync', '💬', 'teal'),
      ('DataLens', 'Analytics dashboard for CSV/JSON uploads with interactive D3 charts.',
       ARRAY['React','D3.js','Flask','MySQL'], 'https://datalens.demo', 'https://github.com/alexmorgan/datalens', '📊', 'coral');
    `);
    console.log('✅ DB seeded with sample projects');
  }
}

// ── Routes ──────────────────────────────────────────────────────────────────

// GET /api/projects  — fetch all projects
app.get('/api/projects', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM projects ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// GET /api/projects/:id
app.get('/api/projects/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM projects WHERE id = $1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Project not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/projects  — add a new project (protect this in production with auth middleware)
app.post('/api/projects', async (req, res) => {
  const { title, description, tech, demo_url, repo_url, icon, color } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO projects (title, description, tech, demo_url, repo_url, icon, color)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [title, description, tech || [], demo_url, repo_url, icon, color]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// DELETE /api/projects/:id
app.delete('/api/projects/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM projects WHERE id = $1', [req.params.id]);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// POST /api/contact  — handle contact form submissions
app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }
  try {
    await pool.query(
      'INSERT INTO contacts (name, email, message) VALUES ($1, $2, $3)',
      [name, email, message]
    );
    // Optional: send an email notification here using nodemailer
    res.json({ success: true, message: "Thanks! I'll be in touch soon." });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save message' });
  }
});

// GET /api/contacts  — view all messages (protect with auth in production!)
app.get('/api/contacts', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM contacts ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

// Health check
app.get('/', (req, res) => res.json({ status: 'ok', message: 'Portfolio API is running 🚀' }));

// ── Start ───────────────────────────────────────────────────────────────────
initDB()
  .then(() => app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`)))
  .catch(err => { console.error('DB init failed:', err); process.exit(1); });
