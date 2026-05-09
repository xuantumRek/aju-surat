require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const { sequelize, testConnection } = require('./config/database');
require('./models');

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  hsts: false,
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: false,
  crossOriginResourcePolicy: false,
}));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'aju-surat-backend',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

app.get('/health/db', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'error', database: 'disconnected', message: error.message });
  }
});

// API routes
const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api', (req, res) => {
  res.json({
    message: 'Welcome to AjuSurat API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      dbHealth: 'GET /health/db',
      auth: { login: 'POST /api/auth/login', me: 'GET /api/auth/me' },
      public: {
        listLetterTypes: 'GET /api/letter-types',
        getLetterType: 'GET /api/letter-types/:id',
        submitRequest: 'POST /api/requests',
        trackRequest: 'GET /api/requests/:request_number/track',
      },
      admin: {
        stats: 'GET /api/admin/stats',
        listRequests: 'GET /api/admin/requests',
        getRequestDetail: 'GET /api/admin/requests/:id',
        verifyRequest: 'POST /api/admin/requests/:id/verify (staff)',
        rejectRequest: 'POST /api/admin/requests/:id/reject',
        approveRequest: 'POST /api/admin/requests/:id/approve (approver)',
      },
    },
  });
});

// Serve Frontend (production only)
if (isProduction) {
  const frontendPath = path.join(__dirname, '..', 'public');
  console.log(`Serving static files from: ${frontendPath}`);
  
  app.use(express.static(frontendPath));
  
  // SPA catch-all
  app.use((req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/health')) return next();
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
}

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// Start server
const start = async () => {
  try {
    await testConnection();
    
    if (process.env.AUTO_MIGRATE === 'true') {
      console.log('Running database migration...');
      await sequelize.sync({ alter: false });
      console.log('Database synchronized.');
      
      // Auto seed kalau env var aktif
      if (process.env.AUTO_SEED === 'true') {
        console.log('Running seed...');
        const { seedAll } = require('./migrations/seedFunction');
        await seedAll();
        console.log('Seed completed.');
      }
    }
  } catch (error) {
    console.warn('Database connection failed, but server will start anyway.');
    console.warn('Reason:', error.message);
  }
  
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
};

start();