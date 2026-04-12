/**
 * MedCheck AI Backend Server
 * Production-ready Express server for medical report analysis
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './src/config/database.js';
import uploadRoutes from './src/routes/uploadRoutes.js';
import symptomRoutes from './src/routes/symptomRoutes.js';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Get port from environment or default to 5000
const PORT = process.env.PORT || 5000;

/**
 * CORS Configuration
 * Allow requests from frontend development server and production
 */
const corsOptions = {
  origin: [
    'http://localhost:5173',  // Vite dev server
    'http://localhost:5174',
    'http://localhost:5175',
    'http://localhost:5176',
    'http://localhost:5177',
    'http://localhost:3000',  // React dev server
    'http://127.0.0.1:5173',
    process.env.FRONTEND_URL  // Production frontend URL
  ].filter(Boolean),
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

/**
 * Middleware
 */
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * Request Logging Middleware
 * Logs all incoming requests for debugging
 */
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

/**
 * Health Check Endpoint
 * Simple endpoint to verify server is running
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MedCheck AI Backend is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

/**
 * API Routes
 */
app.use('/api/upload', uploadRoutes);
app.use('/api', symptomRoutes);

/**
 * Root Endpoint
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to MedCheck AI Backend API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      upload: 'POST /api/upload',
      reports: 'GET /api/upload',
      reportById: 'GET /api/upload/:id',
      deleteReport: 'DELETE /api/upload/:id',
      analyzeSymptoms: 'POST /api/analyze-symptoms',
      quickCheck: 'POST /api/quick-check',
      testCases: 'POST /api/test-cases'
    }
  });
});

/**
 * 404 Handler
 * Catch-all for undefined routes
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
    availableEndpoints: [
      'GET /',
      'GET /health',
      'POST /api/upload',
      'GET /api/upload',
      'GET /api/upload/:id',
      'DELETE /api/upload/:id',
      'POST /api/analyze-symptoms',
      'POST /api/quick-check',
      'POST /api/test-cases'
    ]
  });
});

/**
 * Global Error Handler
 * Catches all errors and returns appropriate response
 */
app.use((err, req, res, next) => {
  console.error('❌ Global Error Handler:', err);
  
  // Handle specific error types
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: Object.values(err.errors).map(e => e.message).join(', ')
    });
  }
  
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: 'Invalid ID Format',
      message: 'The provided ID is not valid'
    });
  }
  
  if (err.code === 'ENOENT') {
    return res.status(500).json({
      success: false,
      error: 'File System Error',
      message: 'Required directory or file not found'
    });
  }
  
  // Default error response
  res.status(err.status || 500).json({
    success: false,
    error: err.name || 'Internal Server Error',
    message: err.message || 'An unexpected error occurred',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

/**
 * Graceful Shutdown Handler
 * Properly close database connection on shutdown
 */
const gracefulShutdown = (signal) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);
  
  // Close server
  server.close(() => {
    console.log('✅ HTTP server closed');
    
    // Close database connection
    import('./src/config/database.js').then(({ disconnectDB }) => {
      disconnectDB().then(() => {
        console.log('✅ Database connection closed');
        process.exit(0);
      }).catch((err) => {
        console.error('❌ Error closing database:', err);
        process.exit(1);
      });
    });
  });
  
  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('❌ Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Listen for shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('UNHANDLED_REJECTION');
});

/**
 * Start Server
 */
const startServer = async () => {
  try {
    // Connect to MongoDB (optional for development)
    if (process.env.MONGO_URI) {
      console.log('🔌 Connecting to MongoDB...');
      await connectDB();
    } else {
      console.log('⚠️  MONGO_URI not set. Running without database persistence.');
      console.log('   Set MONGO_URI in .env file to enable database storage.\n');
    }
    
    // Start HTTP server
    const server = app.listen(PORT, () => {
      console.log('\n🚀 MedCheck AI Backend Server Started');
      console.log(`📡 Server running on port ${PORT}`);
      console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 API Base URL: http://localhost:${PORT}`);
      console.log('\n📋 Available Endpoints:');
      console.log(`   GET  http://localhost:${PORT}/`);
      console.log(`   GET  http://localhost:${PORT}/health`);
      console.log(`   POST http://localhost:${PORT}/api/upload`);
      console.log(`   GET  http://localhost:${PORT}/api/upload`);
      console.log(`   GET  http://localhost:${PORT}/api/upload/:id`);
      console.log(`   DELETE http://localhost:${PORT}/api/upload/:id`);
      console.log(`   POST http://localhost:${PORT}/api/analyze-symptoms`);
      console.log(`   POST http://localhost:${PORT}/api/quick-check`);
      console.log(`   POST http://localhost:${PORT}/api/test-cases`);
      console.log('\n✨ Server is ready to accept requests!\n');
    });
    
    // Make server available globally for shutdown handler
    global.server = server;
    
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Start the server
startServer();

export default app;
