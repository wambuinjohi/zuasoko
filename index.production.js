import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const APP_DOMAIN = process.env.APP_DOMAIN || 'app.zuasoko.com';
const APP_URL = process.env.APP_URL || `https://${APP_DOMAIN}`;
const NODE_ENV = process.env.NODE_ENV || 'production';
const IS_PRODUCTION = NODE_ENV === 'production';

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Production logging with file rotation
function writeLog(level, category, message, data = null) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    category,
    message,
    data,
    pid: process.pid,
    hostname: APP_DOMAIN,
    environment: NODE_ENV,
    version: '1.0.0'
  };

  // Console output for development, minimal for production
  if (!IS_PRODUCTION) {
    const colors = {
      ERROR: '\x1b[31m',
      WARN: '\x1b[33m',
      INFO: '\x1b[36m',
      DEBUG: '\x1b[90m',
      SUCCESS: '\x1b[32m'
    };
    const reset = '\x1b[0m';
    const color = colors[level] || colors.INFO;
    console.log(`${color}[${timestamp}] [${level}] [${category}]${reset} ${message}`, data ? data : '');
  } else {
    // Production: only log errors and important events to console
    if (level === 'ERROR' || level === 'WARN' || category === 'SERVER_START') {
      console.log(`[${timestamp}] [${level}] ${message}`);
    }
  }

  // Write to daily log files in production
  const logFile = IS_PRODUCTION 
    ? path.join(logsDir, `zuasoko-${new Date().toISOString().split('T')[0]}.log`)
    : path.join(__dirname, 'event_log.txt');

  const logLine = JSON.stringify(logEntry) + '\n';
  fs.appendFile(logFile, logLine, (err) => {
    if (err && !IS_PRODUCTION) {
      console.error('Failed to write to log file:', err);
    }
  });
}

// Production-ready CORS configuration
const allowedOrigins = [
  'https://app.zuasoko.com',
  'https://zuasoko.com',
  'https://www.zuasoko.com',
  // Development origins for testing
  ...(IS_PRODUCTION ? [] : [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5000'
  ])
];

// Security headers middleware
app.use((req, res, next) => {
  if (IS_PRODUCTION) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self';");
  }
  next();
});

// CORS middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      writeLog('WARN', 'CORS_BLOCKED', `CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Enhanced request logging middleware
app.use((req, res, next) => {
  const startTime = Date.now();
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  req.requestId = requestId;
  
  // Log request (minimal in production)
  const logLevel = IS_PRODUCTION && req.url.startsWith('/api/status') ? 'DEBUG' : 'INFO';
  writeLog(logLevel, 'HTTP_REQUEST', `${req.method} ${req.url}`, {
    requestId,
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip || req.connection.remoteAddress,
    origin: req.get('Origin'),
    headers: {
      'content-type': req.get('Content-Type'),
      'authorization': req.get('Authorization') ? '[PRESENT]' : '[NONE]'
    }
  });

  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const duration = Date.now() - startTime;
    const level = res.statusCode >= 500 ? 'ERROR' : 
                  res.statusCode >= 400 ? 'WARN' : 
                  IS_PRODUCTION && req.url.startsWith('/api/status') ? 'DEBUG' : 'INFO';
    
    writeLog(level, 'HTTP_RESPONSE', `${req.method} ${req.url} - ${res.statusCode}`, {
      requestId,
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('Content-Length') || (chunk ? chunk.length : 0)
    });

    originalEnd.call(this, chunk, encoding);
  };

  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    version: '1.0.0',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    domain: APP_DOMAIN
  };
  
  writeLog('INFO', 'HEALTH_CHECK', 'Health check requested', health);
  res.json(health);
});

// API status endpoint
app.get('/api/status', (req, res) => {
  writeLog('INFO', 'API_STATUS', 'Status check requested');
  
  const status = {
    status: 'online',
    message: 'Zuasoko API is running',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    version: '1.0.0',
    domain: APP_DOMAIN,
    uptime: Math.floor(process.uptime()),
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024)
    }
  };
  
  res.json(status);
});

// API logging endpoint
app.post('/api/logs', (req, res) => {
  try {
    const { logs } = req.body;
    
    if (!logs || !Array.isArray(logs)) {
      writeLog('WARN', 'LOGGING_API', 'Invalid logs format received', {
        receivedType: typeof logs,
        hasLogs: !!logs,
        contentType: req.get('Content-Type')
      });
      return res.status(400).json({ error: 'Invalid logs format' });
    }
    
    writeLog('INFO', 'LOGGING_API', `Received ${logs.length} log entries from client`);
    
    // Process each log entry
    logs.forEach(logEntry => {
      if (logEntry && logEntry.level && logEntry.category && logEntry.message) {
        const enhancedLog = {
          ...logEntry,
          userAgent: req.get('User-Agent'),
          clientUrl: req.get('Origin') || req.get('Referer'),
          userId: logEntry.userId || 'anonymous',
          sessionId: logEntry.sessionId || 'unknown',
          serverReceived: new Date().toISOString(),
          source: 'client'
        };
        
        const logFile = IS_PRODUCTION 
          ? path.join(logsDir, `client-${new Date().toISOString().split('T')[0]}.log`)
          : path.join(__dirname, 'event_log.txt');
        
        const logLine = JSON.stringify(enhancedLog) + '\n';
        fs.appendFileSync(logFile, logLine);
      }
    });
    
    res.json({ received: logs.length, status: 'success' });
  } catch (error) {
    writeLog('ERROR', 'LOGGING_API', 'Error processing logs', { error: error.message });
    res.status(500).json({ error: 'Failed to process logs' });
  }
});

// Mock API endpoints for demonstration
app.get('/api/marketplace/products', (req, res) => {
  writeLog('INFO', 'API_MARKETPLACE', 'Products requested');
  
  const products = [
    {
      id: 1,
      name: "Fresh Tomatoes",
      price: 120,
      unit: "kg",
      farmer: "John Kamau",
      location: "Nyeri",
      image: "/images/tomatoes.jpg",
      inStock: true,
      quality: "Grade A"
    },
    {
      id: 2,
      name: "Sweet Potatoes",
      price: 80,
      unit: "kg",
      farmer: "Mary Wanjiku",
      location: "Meru",
      image: "/images/sweet-potatoes.jpg",
      inStock: true,
      quality: "Premium"
    }
  ];
  
  res.json({ products, total: products.length });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  writeLog('INFO', 'AUTH_LOGIN', 'Login attempt', { email: email?.substring(0, 3) + '***' });
  
  // Mock authentication
  if (email && password) {
    const user = {
      id: 1,
      email,
      name: "Demo User",
      role: email.includes('admin') ? 'admin' : 'customer',
      token: `mock_token_${Date.now()}`
    };
    
    writeLog('SUCCESS', 'AUTH_LOGIN', 'Login successful', { userId: user.id, role: user.role });
    res.json({ success: true, user });
  } else {
    writeLog('WARN', 'AUTH_LOGIN', 'Login failed - missing credentials');
    res.status(400).json({ error: 'Email and password required' });
  }
});

// Static files with enhanced caching
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath, {
  setHeaders: (res, filePath) => {
    if (IS_PRODUCTION) {
      if (filePath.includes('.js') || filePath.includes('.css')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); // 1 year for assets
      } else if (filePath.includes('index.html')) {
        res.setHeader('Cache-Control', 'no-cache'); // No cache for HTML
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400'); // 1 day for other files
      }
    }
  }
}));

// Check if dist directory exists
if (!fs.existsSync(distPath)) {
  writeLog('ERROR', 'DIST_MISSING', 'dist directory not found - run npm run build first');
} else {
  const indexHtmlPath = path.join(distPath, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    writeLog('ERROR', 'INDEX_HTML_MISSING', 'dist/index.html not found - run npm run build first');
  } else {
    writeLog('SUCCESS', 'STATIC_FILES_READY', 'Static files directory found and ready', {
      distPath,
      indexHtmlExists: true
    });
  }
}

// SPA fallback - serve index.html for any non-API routes
app.get('*', (req, res) => {
  // Don't serve index.html for API routes
  if (req.url.startsWith('/api/') || req.url.startsWith('/health') || req.url.startsWith('/debug') || req.url.startsWith('/test-api')) {
    writeLog('WARN', 'API_NOT_FOUND', `API endpoint not found: ${req.url}`);
    return res.status(404).json({ 
      error: 'API endpoint not found',
      path: req.url,
      timestamp: new Date().toISOString()
    });
  }

  const indexPath = path.join(distPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    writeLog('ERROR', 'SPA_FALLBACK_FAILED', 'index.html not found for SPA routing');
    res.status(500).json({ error: 'Application not built properly' });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  writeLog('ERROR', 'UNHANDLED_ERROR', error.message, {
    stack: error.stack,
    url: req.url,
    method: req.method
  });
  
  res.status(500).json({
    error: IS_PRODUCTION ? 'Internal Server Error' : error.message,
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  writeLog('INFO', 'SHUTDOWN', 'Received SIGTERM, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  writeLog('INFO', 'SHUTDOWN', 'Received SIGINT, shutting down gracefully');
  process.exit(0);
});

// Start server
app.listen(PORT, () => {
  writeLog('SUCCESS', 'SERVER_START', `🚀 Zuasoko server running on port ${PORT}`, {
    port: PORT,
    environment: NODE_ENV,
    url: APP_URL,
    pid: process.pid,
    nodeVersion: process.version,
    domain: APP_DOMAIN
  });
});

export default app;
