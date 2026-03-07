require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

// express-mongo-sanitize is incompatible with Express 5 read-only req.query.
// Use a lightweight custom sanitizer instead.
const sanitizeValue = (v) => {
  if (typeof v === 'string') return v.replace(/[$]/g, '');
  if (Array.isArray(v)) return v.map(sanitizeValue);
  if (v && typeof v === 'object') return sanitizeObject(v);
  return v;
};
const sanitizeObject = (obj) => {
  const out = {};
  for (const key of Object.keys(obj)) {
    if (!key.startsWith('$')) out[key] = sanitizeValue(obj[key]);
  }
  return out;
};
const mongoSanitize = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') req.body = sanitizeObject(req.body);
  if (req.params && typeof req.params === 'object') req.params = sanitizeObject(req.params);
  next();
};

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { globalLimiter } = require('./middleware/rateLimiter');

const authRoutes = require('./routes/authRoutes');
const claimRoutes = require('./routes/claimRoutes');
const officerRoutes = require('./routes/officerRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Security & Logging ─────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: [
      process.env.CLIENT_CITIZEN_URL || 'http://localhost:5173',
      process.env.CLIENT_ADMIN_URL || 'http://localhost:4200',
    ],
    credentials: true,
  })
);
// Global rate limit: 100 req / 15 min
app.use(globalLimiter);
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));

// ─── Body Parsers ───────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
// NoSQL injection prevention (custom sanitizer — compatible with Express 5)
app.use(mongoSanitize);

// ─── Static Files (uploads) ─────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Routes ─────────────────────────────────────────────────────────────────
app.get('/', (_req, res) => res.json({ success: true, message: 'GovClear API' }));

app.use('/api/auth', authRoutes);       // includes authLimiter on login route
app.use('/api/claims', claimRoutes);
app.use('/api/officers', officerRoutes);

// ─── 404 ────────────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// ─── Central Error Handler (must be last) ───────────────────────────────────
app.use(errorHandler);

// ─── Start ──────────────────────────────────────────────────────────────────
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`GovClear API running on port ${PORT}`);
  });
});

module.exports = app;