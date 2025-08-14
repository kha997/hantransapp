const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

console.log('App.js: Starting application initialization...');

console.log('App: Starting HanTransApp server...');

const app = express();

// Database connection
const connectDB = async () => {
  try {
    console.log('App: Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hantransapp');
    console.log('App: MongoDB connected successfully');
  } catch (error) {
    console.error('App: MongoDB connection error:', error);
    process.exit(1);
  }
};

// Connect to database
connectDB().then(() => {
  console.log('App.js: Database connection successful, continuing with route setup...');
}).catch((error) => {
  console.error('App.js: Database connection failed:', error);
  process.exit(1);
});

// Middleware
console.log('App: Setting up middleware...');

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3001',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`App: ${req.method} ${req.path} - User: ${req.user?.email || 'Anonymous'}`);
  console.log(`App: Request headers:`, req.headers);
  console.log(`App: Request query:`, req.query);
  console.log(`App: Request body keys:`, Object.keys(req.body || {}));
  next();
});

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

console.log('App: Middleware setup complete');

// Routes
console.log('App: Setting up routes...');

const routes = require('./routes');
app.use('/api', routes);

console.log('App.js: All routes mounted successfully');

// Health check endpoint
app.get('/health', (req, res) => {
  console.log('App: Health check requested');
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Serve static files from React build (for production)
if (process.env.NODE_ENV === 'production') {
  console.log('App: Setting up production static file serving...');
  app.use(express.static(path.join(__dirname, '../client/build')));

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('App: Unhandled error:', err);
  console.error('App: Error stack:', err.stack);

  // Don't leak error details in production
  const isDevelopment = process.env.NODE_ENV !== 'production';

  res.status(err.status || 500).json({
    success: false,
    error: isDevelopment ? err.message : 'Internal server error',
    ...(isDevelopment && { stack: err.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  console.log(`App: 404 - Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`App: Server running on port ${PORT}`);
  console.log(`App: Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`App: MongoDB URI: ${process.env.MONGODB_URI || 'mongodb://localhost:27017/hantransapp'}`);
  console.log('App: Server startup complete');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('App: SIGTERM received, shutting down gracefully...');
  mongoose.connection.close(() => {
    console.log('App: MongoDB connection closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('App: SIGINT received, shutting down gracefully...');
  mongoose.connection.close(() => {
    console.log('App: MongoDB connection closed');
    process.exit(0);
  });
});

module.exports = app;