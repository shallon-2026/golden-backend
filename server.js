require('dotenv').config();

const express   = require('express');
const cors      = require('cors');
const helmet    = require('helmet');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB    = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const scheduler    = require('./utils/scheduler');

// ── Route imports ────────────────────────────────────────────
const sessionRoutes   = require('./routes/session');
const questionsRoutes = require('./routes/questions');
const imagesRoutes    = require('./routes/images');
const aiRoutes = require("./routes/ai");
const wishesRoutes    = require('./routes/wishes');
const notesRoutes     = require('./routes/notes');
const tasksRoutes     = require('./routes/tasks');
const youtubeRoutes   = require('./routes/youtube');
const quotesRoutes    = require('./routes/quotes');

const app = express();

// ── Connect Database ─────────────────────────────────────────
connectDB();

// ── CORS Configuration (must come BEFORE other middleware) ───
const corsOptions = {
  origin: function (origin, callback) {
    const allowed = [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:3000',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:3000',
      process.env.FRONTEND_URL,
    ].filter(Boolean);

    // Allow requests with no origin (Postman, mobile, curl)
    if (!origin || allowed.includes(origin)) {
      callback(null, true);
    } else {
      // In development allow everything
      if (process.env.NODE_ENV !== 'production') {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  credentials:    true,
  methods:        ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'x-session-id',
    'Accept',
    'Origin',
    'X-Requested-With',
  ],
  optionsSuccessStatus: 200, // Some browsers need 200 for OPTIONS
};

// Apply CORS middleware globally — handles OPTIONS automatically
app.use(cors(corsOptions));

// ── Helmet (security headers) ────────────────────────────────
app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy:     false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// ── Request Logging ──────────────────────────────────────────
app.use(morgan('dev'));

// ── Body Parsers ─────────────────────────────────────────────
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ── Rate Limiting ────────────────────────────────────────────
const limiter = rateLimit({
  windowMs:        15 * 60 * 1000, // 15 minutes
  max:             500,
  standardHeaders: true,
  legacyHeaders:   false,
  message:         { error: 'Too many requests — please try again later.' },
  skip: (req) => req.method === 'OPTIONS', // Don't rate-limit preflight
});
app.use('/api/', limiter);

// ── Health Check ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    status:    '✨ Golden Sovereignty Backend — Online',
    timestamp: new Date().toISOString(),
    db:        mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    node:      process.version,
    version:   '2.0.0',
  });
});

// ── API Routes ───────────────────────────────────────────────
app.use('/api/session',   sessionRoutes);
app.use('/api/questions', questionsRoutes);
app.use('/api/images',    imagesRoutes);
app.use('/api/wishes',    wishesRoutes);
app.use("/api/ai", aiRoutes);
app.use('/api/notes',     notesRoutes);
app.use('/api/tasks',     tasksRoutes);
app.use('/api/youtube',   youtubeRoutes);
app.use('/api/quotes',    quotesRoutes);

// ── 404 Handler ──────────────────────────────────────────────
// NOTE: Express 5 / new path-to-regexp does NOT support bare '*'
// Use '/{*path}' for Express 5 or just a catch-all function
app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ── Global Error Handler ─────────────────────────────────────
app.use(errorHandler);

// ── Start Background Scheduler ───────────────────────────────
try {
  scheduler.init();
} catch (err) {
  console.warn('⚠️  Scheduler failed to start:', err.message);
}

// ── Start HTTP Server ────────────────────────────────────────
const PORT = parseInt(process.env.PORT, 10) || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║   🏆  Golden Sovereignty Backend  v2.0         ║
║   🚀  Listening on  : http://localhost:${PORT}    ║
║   🌍  Environment   : ${(process.env.NODE_ENV || 'development').padEnd(12)}         ║
║   🟢  Node.js       : ${process.version.padEnd(12)}         ║
║   ✅  Status        : Ready                    ║
╚═══════════════════════════════════════════════╝
  `);
});

module.exports = app;