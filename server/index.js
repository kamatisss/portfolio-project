const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Load environment variables (supports server/.env or root .env)
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { query } = require('./db');
const { seedDatabase } = require('./seedData');
const { ensureSchema } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Dynamic CORS configuration for local development and Render production deployment
const defaultAllowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
];

const customOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((url) => url.trim().replace(/\/+$/, ''))
  : [];

const allowedOrigins = [...defaultAllowedOrigins, ...customOrigins];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, server-to-server, health probes)
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (
        allowedOrigins.includes(normalizedOrigin) ||
        allowedOrigins.includes('*')
      ) {
        return callback(null, true);
      }
      console.warn(`[CORS] Disallowed request origin: ${origin}`);
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-forwarded-for'],
  })
);

app.use(express.json());

// Helper for standardized success/error responses
const handleSuccess = (res, data, statusCode = 200, extra = {}) => {
  res.status(statusCode).json({ success: true, data, ...extra });
};

const handleError = (res, err, defaultMsg = 'Internal Server Error', statusCode = 500) => {
  console.error(`[API Error]:`, err);
  // Never leak database/internal error details to the client
  res.status(statusCode).json({
    success: false,
    error: defaultMsg,
  });
};

// Lightweight Health Check endpoint for Render uptime/liveness monitoring
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Database Health Check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const dbTest = await query('SELECT NOW() as current_time');
    handleSuccess(res, {
      status: 'UP',
      timestamp: dbTest.rows[0].current_time,
      database: 'Supabase PostgreSQL Connected',
    });
  } catch (err) {
    handleError(res, err, 'Health check failed: database unreachable', 500);
  }
});

// Generic CRUD Helper Generator
const createCrudRoutes = (tableName, primaryKey, defaultOrderBy = '') => {
  const router = express.Router();
  const orderClause = defaultOrderBy ? ` ORDER BY ${defaultOrderBy}` : ` ORDER BY ${primaryKey} ASC`;

  // GET ALL
  router.get('/', async (req, res) => {
    try {
      const result = await query(`SELECT * FROM ${tableName}${orderClause}`);
      handleSuccess(res, result.rows);
    } catch (err) {
      handleError(res, err, `Failed to fetch records from ${tableName}`);
    }
  });

  // GET BY ID
  router.get('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const result = await query(`SELECT * FROM ${tableName} WHERE ${primaryKey} = $1`, [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: `Record not found in ${tableName}` });
      }
      handleSuccess(res, result.rows[0]);
    } catch (err) {
      handleError(res, err, `Failed to fetch record ${req.params.id} from ${tableName}`);
    }
  });

  return router;
};

// eslint-disable-next-line no-unused-vars
const _disabledWriteRoutes = (router, tableName, primaryKey) => {
  // POST / CREATE
  router.post('/', async (req, res) => {
    try {
      const keys = Object.keys(req.body);
      if (keys.length === 0) {
        return res.status(400).json({ success: false, error: 'Request body cannot be empty' });
      }
      const values = Object.values(req.body);
      const cols = keys.join(', ');
      const placeholders = keys.map((_, idx) => `$${idx + 1}`).join(', ');

      const sql = `INSERT INTO ${tableName} (${cols}) VALUES (${placeholders}) RETURNING *`;
      const result = await query(sql, values);
      handleSuccess(res, result.rows[0], 201);
    } catch (err) {
      handleError(res, err, `Failed to create record in ${tableName}`, 400);
    }
  });

  // PUT / UPDATE
  router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const keys = Object.keys(req.body);
      if (keys.length === 0) {
        return res.status(400).json({ success: false, error: 'No fields provided for update' });
      }
      const values = Object.values(req.body);
      const setClause = keys.map((key, idx) => `${key} = $${idx + 1}`).join(', ');
      values.push(id);

      const sql = `UPDATE ${tableName} SET ${setClause} WHERE ${primaryKey} = $${values.length} RETURNING *`;
      const result = await query(sql, values);
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: `Record not found in ${tableName}` });
      }
      handleSuccess(res, result.rows[0]);
    } catch (err) {
      handleError(res, err, `Failed to update record ${req.params.id} in ${tableName}`, 400);
    }
  });

  // DELETE
  router.delete('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const result = await query(`DELETE FROM ${tableName} WHERE ${primaryKey} = $1 RETURNING *`, [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: `Record not found in ${tableName}` });
      }
      handleSuccess(res, { deleted: true, record: result.rows[0] });
    } catch (err) {
      handleError(res, err, `Failed to delete record ${req.params.id} from ${tableName}`);
    }
  });

  return router;
};

// Mount 12 Table CRUD Routers
app.use('/api/users', createCrudRoutes('users', 'user_id'));
app.use('/api/categories', createCrudRoutes('categories', 'category_id', 'display_order ASC'));
app.use('/api/skills', createCrudRoutes('skills', 'skill_id', 'proficiency_level DESC'));
app.use('/api/projects', createCrudRoutes('projects', 'project_id', 'is_featured DESC, project_id ASC'));
app.use('/api/project-details', createCrudRoutes('project_details', 'detail_id'));
app.use('/api/project-skills', createCrudRoutes('project_skills', 'project_skill_id', 'display_priority ASC'));
app.use('/api/experiences', createCrudRoutes('experiences', 'experience_id', 'start_date DESC'));
app.use('/api/experience-responsibilities', createCrudRoutes('experience_responsibilities', 'responsibility_id', 'display_order ASC'));
app.use('/api/certifications', createCrudRoutes('certifications', 'certification_id', 'issue_date DESC'));
app.use('/api/testimonials', createCrudRoutes('testimonials', 'testimonial_id', 'rating DESC'));
app.use('/api/blog-posts', createCrudRoutes('blog_posts', 'post_id', 'published_at DESC'));

// Custom endpoint for contact form submission (capturing IP & timestamp)
const contactHits = new Map(); // ip -> [timestamps]
const CONTACT_WINDOW_MS = 10 * 60 * 1000;
const CONTACT_MAX_PER_WINDOW = 3;

app.post('/api/contact', async (req, res) => {
  try {
    const { sender_name, sender_email, subject, message_body, website } = req.body || {};
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();

    // Honeypot: bots fill hidden "website" field. Pretend success, store nothing.
    if (website) {
      return handleSuccess(res, null, 201, { message: 'Message sent successfully!' });
    }

    const now = Date.now();
    const hits = (contactHits.get(clientIp) || []).filter((t) => now - t < CONTACT_WINDOW_MS);
    if (hits.length >= CONTACT_MAX_PER_WINDOW) {
      return res.status(429).json({ success: false, error: 'Too many messages. Please try again later.' });
    }

    const str = (v) => (typeof v === 'string' ? v.trim() : '');
    const name = str(sender_name), email = str(sender_email), body = str(message_body), subj = str(subject);
    if (!name || !email || !body) {
      return res.status(400).json({ success: false, error: 'Name, email, and message are required.' });
    }
    if (name.length > 120 || email.length > 254 || subj.length > 200 || body.length > 5000 || !/^[^s@]+@[^s@]+.[^s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Please check your name, email, and message.' });
    }
    hits.push(now);
    contactHits.set(clientIp, hits);

    const result = await query(
      `INSERT INTO contact_messages (sender_name, sender_email, subject, message_body, ip_address, is_read, received_at)
       VALUES ($1, $2, $3, $4, $5, false, NOW())
       RETURNING *`,
      [name, email, subj || 'Portfolio Contact Inquiry', body, clientIp]
    );

    handleSuccess(res, { message_id: result.rows[0].message_id }, 201, { message: 'Message sent successfully!' });
  } catch (err) {
    handleError(res, err, 'Failed to submit contact message', 500);
  }
});

// Aggregated Full Portfolio Endpoint
app.get('/api/portfolio/summary', async (req, res) => {
  try {
    // Fetch user profile (first user)
    const userRes = await query('SELECT * FROM users ORDER BY user_id ASC LIMIT 1');
    const user = userRes.rows[0] || null;

    // Fetch Categories & Skills
    const catRes = await query('SELECT * FROM categories WHERE is_active = true ORDER BY display_order ASC');
    const skillRes = await query('SELECT * FROM skills ORDER BY proficiency_level DESC');

    // Fetch Projects with Details & Skills
    const projRes = await query('SELECT * FROM projects ORDER BY is_featured DESC, project_id ASC');
    const detailsRes = await query('SELECT * FROM project_details');
    const projSkillsRes = await query(`
      SELECT ps.*, s.skill_name, s.icon_url 
      FROM project_skills ps
      LEFT JOIN skills s ON ps.skill_id = s.skill_id
      ORDER BY ps.display_priority ASC
    `);

    // Map details and skills into project objects
    const projects = projRes.rows.map((p) => {
      const details = detailsRes.rows.find((d) => d.project_id === p.project_id) || null;
      const skills = projSkillsRes.rows.filter((ps) => ps.project_id === p.project_id);
      return { ...p, details, skills };
    });

    // Fetch Experiences with Responsibilities
    const expRes = await query('SELECT * FROM experiences ORDER BY start_date DESC');
    const respRes = await query('SELECT * FROM experience_responsibilities ORDER BY display_order ASC');
    const experiences = expRes.rows.map((e) => {
      const responsibilities = respRes.rows.filter((r) => r.experience_id === e.experience_id);
      return { ...e, responsibilities };
    });

    // Fetch Certifications
    const certsRes = await query('SELECT * FROM certifications ORDER BY issue_date DESC');

    // Fetch Testimonials
    const testRes = await query('SELECT * FROM testimonials WHERE is_published = true ORDER BY rating DESC');

    // Fetch Blog Posts
    const blogRes = await query('SELECT * FROM blog_posts WHERE is_published = true ORDER BY published_at DESC');

    handleSuccess(res, {
      user,
      categories: catRes.rows,
      skills: skillRes.rows,
      projects,
      experiences,
      certifications: certsRes.rows,
      testimonials: testRes.rows,
      blog_posts: blogRes.rows,
    });
  } catch (err) {
    handleError(res, err, 'Failed to assemble portfolio summary');
  }
});

// Seeding is CLI-only (npm run seed); no public endpoint.

// Serve static frontend assets if client/dist exists (single-service Render deployment)
const clientDistPath = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));

  // SPA fallback for all non-API GET routes (Express 5 compatible)
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/health')) {
      return res.sendFile(path.join(clientDistPath, 'index.html'));
    }
    next();
  });
}

// Start Express Server
const server = app.listen(PORT, '0.0.0.0', async () => {
  console.log(`====================================================`);
  console.log(`🚀 Portfolio Server running on port ${PORT}`);
  console.log(`📡 Allowed Origins: ${allowedOrigins.join(', ')}`);
  console.log(`====================================================`);
  try {
    await ensureSchema();
    await seedDatabase(false);
  } catch (err) {
    console.error('Initial auto-seed check encountered error:', err.message);
  }
});

// Graceful shutdown handling for Render container lifecycle
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server...');
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
});
