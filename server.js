const express = require('express');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const app = express();
const port = process.env.PORT || 3000;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  host: process.env.PGHOST,
  port: process.env.PGPORT ? Number(process.env.PGPORT) : undefined,
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD
});

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(254) NOT NULL,
      project VARCHAR(100) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(254) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

async function persistInquiry(inquiry) {
  const id = crypto.randomUUID();
  await pool.query(
    `INSERT INTO inquiries (id, name, email, project, message)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, inquiry.name, inquiry.email, inquiry.project, inquiry.message]
  );
  return { id };
}

const allowedProjects = new Set([
  'Website or digital product',
  'Creative direction',
  'Photography',
  'Something else'
]);

app.use(express.json({ limit: '10kb' }));

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.get('/api/health', (req, res) => {
  pool.query('SELECT 1')
    .then(() => res.status(200).json({ status: 'ok', database: 'connected' }))
    .catch((error) => {
      console.error('Database health check failed:', error);
      res.status(503).json({ status: 'error', database: 'unavailable' });
    });
});

app.post('/api/auth/signup', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name || name.length > 100) {
    return res.status(400).json({ error: 'Enter your full name.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
  }

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const id = crypto.randomUUID();
    await pool.query(
      'INSERT INTO users (id, name, email, password_hash) VALUES ($1, $2, $3, $4)',
      [id, name, email, passwordHash]
    );
    return res.status(201).json({ message: 'Account created successfully.', userId: id });
  } catch (error) {
    console.error('Failed to create account:', error);
    return res.status(500).json({ error: 'Could not create your account.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Enter your email and password.' });
  }

  try {
    const result = await pool.query(
      'SELECT id, name, password_hash FROM users WHERE email = $1',
      [email]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }
    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }
    return res.status(200).json({ message: 'Signed in successfully.', user: { id: user.id, name: user.name } });
  } catch (error) {
    console.error('Failed to sign in:', error);
    return res.status(500).json({ error: 'Could not sign you in.' });
  }
});

app.post('/api/inquiries', async (req, res) => {
  const { name, email, project, message } = req.body || {};
  const inquiry = {
    name: typeof name === 'string' ? name.trim() : '',
    email: typeof email === 'string' ? email.trim() : '',
    project: typeof project === 'string' ? project.trim() : '',
    message: typeof message === 'string' ? message.trim() : ''
  };
  const errors = {};

  if (!inquiry.name || inquiry.name.length > 100) {
    errors.name = 'Name is required and must be 100 characters or fewer.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email) || inquiry.email.length > 254) {
    errors.email = 'Enter a valid email address.';
  }
  if (!allowedProjects.has(inquiry.project)) {
    errors.project = 'Choose a valid project type.';
  }
  if (!inquiry.message || inquiry.message.length > 5000) {
    errors.message = 'Message is required and must be 5,000 characters or fewer.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Please check the submitted details.', fields: errors });
  }

  try {
    const savedInquiry = await persistInquiry(inquiry);
    return res.status(201).json({
      message: 'Thanks for reaching out. Your inquiry has been received.',
      inquiryId: savedInquiry.id
    });
  } catch (error) {
    console.error('Failed to save contact inquiry:', error);
    return res.status(500).json({ error: 'We could not save your inquiry. Please try again.' });
  }
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use(express.static(path.join(__dirname, '.')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request is too large.' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  console.error('Unhandled server error:', error);
  return res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function start() {
  await initializeDatabase();
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`App listening on 0.0.0.0:${port}`);
  });

  function shutdown(signal) {
    console.log(`${signal} received. Closing server.`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
