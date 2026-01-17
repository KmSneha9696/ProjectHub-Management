require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, closeDB } = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/auth/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const teamRoutes = require('./routes/teamRoutes');

const app = express();

// Validate environment variables
const validateEnvVars = () => {
  const requiredVars = ['MONGODB_URI', 'JWT_SECRET'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:');
    missingVars.forEach(varName => console.error(`   • ${varName}`));
    console.error('💡 Please check your .env file');
    return false;
  }
  
  // Security checks
  if (process.env.JWT_SECRET.length < 32) {
    console.warn('⚠️  JWT_SECRET should be at least 32 characters for security');
  }
  
  if (process.env.JWT_SECRET === 'your_jwt_secret_key_here_change_this_in_production') {
    console.warn('⚠️  Please change the default JWT_SECRET in production');
  }
  
  console.log('✅ Environment variables validated');
  return true;
};

// Initialize database connection with retry mechanism
const initializeDatabase = async () => {
  if (!validateEnvVars()) {
    console.log('⚠️  Server will start without database connection');
    return;
  }
  
  console.log('🚀 Initializing database connection...');
  await connectDB();
};

// Start database connection (non-blocking)
initializeDatabase();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', dashboardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Project Management API',
    version: '1.0.0',
    endpoints: {
      users: '/api/users',
      projects: '/api/projects',
      tasks: '/api/tasks',
      health: '/health'
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('❌ Server Error:', error.message);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

const PORT = process.env.PORT || 8000;

// Cross-platform port cleanup function
const killPortProcess = (port) => {
  return new Promise((resolve) => {
    const { exec } = require('child_process');
    
    if (process.platform === 'win32') {
      // Windows cleanup
      exec(`netstat -ano | findstr :${port}`, (error, stdout) => {
        if (stdout && !error) {
          const lines = stdout.trim().split('\n');
          let killPromises = [];
          
          lines.forEach(line => {
            const parts = line.trim().split(/\s+/);
            const pid = parts[parts.length - 1];
            if (pid && pid !== '0' && !isNaN(pid)) {
              killPromises.push(new Promise((killResolve) => {
                exec(`taskkill /f /pid ${pid}`, (killError) => {
                  if (!killError) {
                    console.log(`🧹 Killed process ${pid} on port ${port}`);
                  }
                  killResolve();
                });
              }));
            }
          });
          
          Promise.all(killPromises).then(() => resolve());
        } else {
          resolve();
        }
      });
    } else {
      // Linux/Mac cleanup
      exec(`lsof -ti:${port}`, (error, stdout) => {
        if (stdout && !error) {
          const pids = stdout.trim().split('\n').filter(pid => pid);
          if (pids.length > 0) {
            exec(`kill -9 ${pids.join(' ')}`, (killError) => {
              if (!killError) {
                console.log(`🧹 Killed processes on port ${port}`);
              }
              resolve();
            });
          } else {
            resolve();
          }
        } else {
          resolve();
        }
      });
    }
  });
};

// Function to find available port
const findAvailablePort = async (startPort) => {
  const net = require('net');
  
  const isPortAvailable = (port) => {
    return new Promise((resolve) => {
      const server = net.createServer();
      server.listen(port, () => {
        server.close(() => resolve(true));
      });
      server.on('error', () => resolve(false));
    });
  };
  
  let port = parseInt(startPort);
  while (port < 65536) {
    if (await isPortAvailable(port)) {
      return port;
    }
    port++;
  }
  throw new Error('No available ports found');
};

// Start server with available port
const startServer = async () => {
  try {
    // Clean up any existing processes on the target port
    await killPortProcess(PORT);
    
    const availablePort = await findAvailablePort(PORT);
    
    const server = app.listen(availablePort, () => {
      console.log('🚀 Server started successfully!');
      console.log(`📡 Server running on port ${availablePort}`);
      console.log(`🌐 Health check: http://localhost:${availablePort}/health`);
      console.log(`📋 API Documentation: http://localhost:${availablePort}/`);
      
      if (availablePort !== parseInt(PORT)) {
        console.log(`⚠️  Port ${PORT} was busy, using port ${availablePort} instead`);
      }
    });

    // Graceful shutdown handlers
    const gracefulShutdown = async (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);
      
      server.close(async () => {
        console.log('🛑 HTTP server closed');
        await closeDB();
        await killPortProcess(availablePort);
        console.log('✅ Cleanup completed');
        process.exit(0);
      });
      
      // Force close after 10 seconds
      setTimeout(() => {
        console.log('⚠️  Forcing server shutdown');
        process.exit(1);
      }, 10000);
    };

    // Handle different shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGUSR2', () => gracefulShutdown('SIGUSR2')); // nodemon restart
    
    // Handle uncaught exceptions
    process.on('uncaughtException', (err) => {
      console.error('💥 Uncaught Exception:', err.message);
      console.error('Stack:', err.stack);
      // Don't exit immediately, try to handle gracefully
      setTimeout(() => {
        gracefulShutdown('UNCAUGHT_EXCEPTION');
      }, 1000);
    });
    
    process.on('unhandledRejection', (err) => {
      console.error('💥 Unhandled Rejection:', err.message);
      console.error('Stack:', err.stack);
      // Don't exit immediately, try to handle gracefully
      setTimeout(() => {
        gracefulShutdown('UNHANDLED_REJECTION');
      }, 1000);
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Start the server
startServer();