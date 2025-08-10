import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import cors from 'cors';
import { initDatabase, authenticateUser, getProducts, seedProducts } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const APP_DOMAIN = process.env.APP_DOMAIN || 'localhost';
const APP_URL = process.env.APP_URL || `http://localhost:${PORT}`;
const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PRODUCTION = NODE_ENV === 'production';

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Enhanced logging function
function writeLog(level, category, message, data = null) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    category,
    message,
    data,
    pid: process.pid,
    hostname: process.env.APP_DOMAIN || 'localhost',
    environment: process.env.NODE_ENV || 'development'
  };

  // Console output with colors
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

  // Write all events to event_log.txt
  const logLine = JSON.stringify(logEntry) + '\n';
  const logFile = path.join(__dirname, 'event_log.txt');

  fs.appendFile(logFile, logLine, (err) => {
    if (err) {
      console.error('Failed to write to event log file:', err);
    }
  });
}

// CORS configuration - Production ready
const allowedOrigins = IS_PRODUCTION
  ? [
      'https://app.zuasoko.com',
      'https://zuasoko.com',
      'https://www.zuasoko.com'
    ]
  : [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://localhost:5000',
      'https://zuasoko.vercel.app',
      /https:\/\/.*\.fly\.dev$/
    ];

// Middleware
app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  const startTime = Date.now();
  
  writeLog('INFO', 'HTTP_REQUEST', `${req.method} ${req.url}`, {
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip || req.connection.remoteAddress,
    headers: {
      'content-type': req.get('Content-Type'),
      'authorization': req.get('Authorization') ? '[PRESENT]' : '[NONE]'
    }
  });

  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const duration = Date.now() - startTime;
    const level = res.statusCode >= 400 ? 'ERROR' : 'INFO';
    
    writeLog(level, 'HTTP_RESPONSE', `${req.method} ${req.url} - ${res.statusCode}`, {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('Content-Length') || 0
    });

    originalEnd.call(this, chunk, encoding);
  };

  next();
});

// Static files with enhanced logging
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath, {
  setHeaders: (res, filePath) => {
    writeLog('DEBUG', 'STATIC_FILE_SERVE', `Serving static file: ${filePath}`);

    // Set appropriate cache headers for production
    if (process.env.NODE_ENV === 'production') {
      if (filePath.includes('.js') || filePath.includes('.css')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400'); // 1 day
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

// Logging endpoint
app.post('/api/logs', (req, res) => {
  try {
    const contentType = req.get('Content-Type') || '';

    // Debug request details
    writeLog('DEBUG', 'LOGGING_API', 'Request details', {
      contentType,
      bodyType: typeof req.body,
      hasBody: !!req.body,
      bodyKeys: req.body ? Object.keys(req.body) : [],
      rawBody: typeof req.body === 'string' ? req.body.substring(0, 100) : null
    });

    const { logs } = req.body;

    if (!Array.isArray(logs)) {
      writeLog('WARN', 'LOGGING_API', 'Invalid logs format received', {
        receivedType: typeof logs,
        hasLogs: !!logs,
        contentType: req.get('Content-Type'),
        bodyType: typeof req.body,
        bodyKeys: req.body ? Object.keys(req.body) : []
      });
      return res.status(400).json({
        error: 'Logs must be an array',
        received: typeof logs,
        expected: 'array',
        debug: {
          contentType,
          bodyType: typeof req.body,
          bodyKeys: req.body ? Object.keys(req.body) : []
        }
      });
    }

    writeLog('INFO', 'LOGGING_API', `Received ${logs.length} log entries from client`);

    // Process each log entry
    logs.forEach(log => {
      const {
        timestamp,
        level,
        category,
        message,
        data,
        stack,
        userAgent,
        url,
        userId,
        sessionId
      } = log;

      // Enhanced log entry with server context
      const enhancedLog = {
        timestamp: timestamp || new Date().toISOString(),
        level: level || 'INFO',
        category: `CLIENT_${category || 'UNKNOWN'}`,
        message: message || 'No message',
        clientData: data,
        stack,
        userAgent,
        clientUrl: url,
        userId: userId || 'anonymous',
        sessionId,
        serverReceived: new Date().toISOString(),
        source: 'client'
      };

      // Write client log to event_log.txt
      const logLine = JSON.stringify(enhancedLog) + '\n';
      const eventLogFile = path.join(__dirname, 'event_log.txt');

      fs.appendFile(eventLogFile, logLine, (err) => {
        if (err) {
          console.error('Failed to write client log to event log:', err);
        }
      });

      // Also log to console for immediate visibility
      if (level === 'ERROR' || level === 'FATAL') {
        console.error(`[CLIENT ${level}] [${category}] ${message}`, {
          data,
          stack,
          userId,
          sessionId
        });
      }
    });

    res.json({ 
      success: true, 
      message: `Processed ${logs.length} log entries`,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    writeLog('ERROR', 'LOGGING_API', 'Failed to process client logs', {
      error: error.message,
      stack: error.stack
    });
    res.status(500).json({ error: 'Failed to process logs' });
  }
});

// API status endpoint
app.get('/api/status', (req, res) => {
  writeLog('INFO', 'API_STATUS', 'Status check requested');
  
  const status = {
    status: 'ok',
    message: 'Zuasoko API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: '1.0.0',
    domain: process.env.APP_DOMAIN || 'localhost',
    port: process.env.PORT || 5000,
    endpoints: {
      marketplace: '/api/marketplace/products',
      categories: '/api/marketplace/categories',
      orders: '/api/orders',
      admin: '/api/admin/analytics/stats',
      health: '/health',
      testApi: '/test-api'
    }
  };

  res.json(status);
});

// Health check endpoint
app.get('/health', (req, res) => {
  const health = {
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    domain: process.env.APP_DOMAIN || 'localhost',
    port: process.env.PORT || 5000,
    checks: {
      memory: process.memoryUsage().heapUsed < 100 * 1024 * 1024, // Less than 100MB
      logs: fs.existsSync(logsDir),
      environment: !!process.env.NODE_ENV,
      distExists: fs.existsSync(distPath)
    }
  };

  const isHealthy = Object.values(health.checks).every(check => check === true);
  
  if (isHealthy) {
    writeLog('DEBUG', 'HEALTH_CHECK', 'Health check passed', health);
    res.json(health);
  } else {
    writeLog('WARN', 'HEALTH_CHECK', 'Health check failed', health);
    res.status(503).json({...health, status: 'unhealthy'});
  }
});

// Database-driven API endpoints
app.get('/api/marketplace/products', async (req, res) => {
  writeLog('INFO', 'API_MARKETPLACE', 'Products requested', {
    query: req.query,
    userAgent: req.get('User-Agent')
  });

  try {
    const products = await getProducts();

    res.json({
      products: products,
      pagination: {
        page: 1,
        limit: 12,
        total: products.length,
        totalPages: 1
      },
      message: `Marketplace with ${products.length} products from database`
    });
  } catch (error) {
    writeLog('ERROR', 'API_MARKETPLACE', 'Failed to get products from database', {
      error: error.message
    });

    res.status(500).json({
      error: 'Failed to load products',
      message: 'Database error'
    });
  }
});

app.get('/api/marketplace/categories', (req, res) => {
  writeLog('INFO', 'API_CATEGORIES', 'Categories requested');
  res.json({ categories: [] });
});

app.get('/api/marketplace/counties', (req, res) => {
  writeLog('INFO', 'API_COUNTIES', 'Counties requested');
  res.json({ counties: [] });
});

// Auth API endpoints
app.post('/api/auth/login', async (req, res) => {
  const { phone, password } = req.body;

  writeLog('INFO', 'API_AUTH_LOGIN', 'Login attempted', {
    phone: phone?.substring(0, 5) + '***',
    receivedPhone: phone,
    receivedPassword: password ? 'present' : 'missing'
  });

  try {
    // Debug: Check what we're working with
    writeLog('DEBUG', 'API_AUTH_LOGIN', 'Authentication data', {
      phone: phone,
      phoneType: typeof phone,
      passwordProvided: !!password,
      passwordLength: password?.length
    });

    // Authenticate user against database
    const user = await authenticateUser(phone, password);

    writeLog('DEBUG', 'API_AUTH_LOGIN', 'Database authentication result', {
      userFound: !!user,
      userId: user?.id,
      userRole: user?.role
    });

    if (user) {
      const token = `api_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      writeLog('INFO', 'API_AUTH_LOGIN', 'User login successful', {
        userId: user.id,
        userRole: user.role
      });

      res.json({
        success: true,
        user: {
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          phone: user.phone,
          email: user.email,
          role: user.role,
          county: user.county,
          verified: user.verified,
          registrationFeePaid: user.registration_fee_paid
        },
        token: token,
        message: 'Login successful'
      });
    } else {
      writeLog('WARN', 'API_AUTH_LOGIN', 'Invalid credentials', {
        phone: phone?.substring(0, 5) + '***'
      });

      res.status(401).json({
        error: 'Invalid credentials',
        message: 'Phone number or password incorrect'
      });
    }
  } catch (error) {
    writeLog('ERROR', 'API_AUTH_LOGIN', 'Authentication error', {
      error: error.message,
      stack: error.stack,
      phone: phone?.substring(0, 5) + '***'
    });

    res.status(500).json({
      error: 'Authentication failed',
      message: 'Server error during authentication'
    });
  }
});

app.post('/api/auth/register', (req, res) => {
  writeLog('INFO', 'API_AUTH_REGISTER', 'Registration attempted', {
    phone: req.body?.phone,
    role: req.body?.role,
    firstName: req.body?.firstName,
    lastName: req.body?.lastName,
    email: req.body?.email,
    county: req.body?.county
  });

  // Return success response for registration
  // In production, this would create the user in the database
  res.status(200).json({
    success: true,
    message: 'Registration successful - please login with your credentials',
    user: {
      id: `user_${Date.now()}`,
      phone: req.body.phone,
      role: req.body.role,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      county: req.body.county,
      verified: false,
      registrationFeePaid: req.body.role === 'CUSTOMER' // Customers don't need fee
    },
    requiresPayment: req.body.role === 'FARMER',
    requiresApproval: req.body.role === 'DRIVER' || req.body.role === 'FARMER_AGENT',
    nextSteps: {
      message: req.body.role === 'FARMER'
        ? 'Please pay the activation fee to start creating consignments'
        : req.body.role === 'DRIVER'
        ? 'Your application will be reviewed by admin'
        : 'You can start using the marketplace immediately'
    }
  });
});

// Admin API endpoints
app.get('/api/admin/users', (req, res) => {
  writeLog('INFO', 'API_ADMIN_USERS', 'Admin users requested');

  // Return admin user only
  const adminUser = {
    id: 'admin-1',
    first_name: 'Admin',
    last_name: 'User',
    phone: '+254722241745',
    email: 'admin@zuasoko.com',
    role: 'ADMIN',
    county: 'Nairobi',
    verified: true,
    registration_fee_paid: true,
    created_at: new Date().toISOString(),
    status: 'approved'
  };

  res.json({
    success: true,
    users: [adminUser],
    total: 1,
    pendingApprovals: 0,
    message: 'Production users - admin only'
  });
});

app.post('/api/admin/users/:userId/approve', (req, res) => {
  writeLog('INFO', 'API_ADMIN_APPROVE', 'User approval requested', {
    userId: req.params.userId
  });
  res.json({
    success: true,
    message: 'User approved successfully'
  });
});

app.post('/api/admin/users/:userId/suspend', (req, res) => {
  writeLog('INFO', 'API_ADMIN_SUSPEND', 'User suspension requested', {
    userId: req.params.userId
  });
  res.json({
    success: true,
    message: 'User suspended successfully'
  });
});

app.delete('/api/admin/users/:userId', (req, res) => {
  writeLog('INFO', 'API_ADMIN_DELETE_USER', 'User deletion requested', {
    userId: req.params.userId
  });
  res.json({
    success: true,
    message: 'User deleted successfully'
  });
});

app.get('/api/admin/analytics/stats', (req, res) => {
  writeLog('INFO', 'API_ADMIN_ANALYTICS', 'Analytics stats requested');
  res.json({
    success: true,
    stats: {
      totalUsers: 1,
      totalFarmers: 0,
      totalCustomers: 0,
      totalDrivers: 0,
      pendingApprovals: 0,
      totalConsignments: 0,
      activeConsignments: 0,
      pendingConsignments: 0,
      approvedConsignments: 0,
      totalOrders: 0,
      pendingOrders: 0,
      completedOrders: 0,
      totalRevenue: 0,
      monthlyRevenue: 0,
      weeklyRevenue: 0,
      totalProducts: 2,
      activeProducts: 2,
      featuredProducts: 0,
      lowStockProducts: 0
    },
    message: 'Production analytics - clean state with admin user and 2 products',
    meta: {
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      server: 'zuasoko-api'
    }
  });
});

app.get('/api/admin/activity', (req, res) => {
  writeLog('INFO', 'API_ADMIN_ACTIVITY', 'Admin activity requested');
  res.json({
    activities: [],
    message: 'Activity log not available from API - using demo data in frontend'
  });
});

// Consignment management endpoints
app.get('/api/admin/consignments', (req, res) => {
  writeLog('INFO', 'API_ADMIN_CONSIGNMENTS', 'Admin consignments requested');
  res.json({
    consignments: [],
    total: 0,
    message: 'No consignments available from API - using empty data'
  });
});

app.post('/api/admin/consignments/:id/approve', (req, res) => {
  writeLog('INFO', 'API_ADMIN_CONSIGNMENT_APPROVE', 'Consignment approval requested', {
    consignmentId: req.params.id
  });
  res.json({
    success: true,
    message: 'Consignment approval simulated'
  });
});

app.post('/api/admin/consignments/:id/reject', (req, res) => {
  writeLog('INFO', 'API_ADMIN_CONSIGNMENT_REJECT', 'Consignment rejection requested', {
    consignmentId: req.params.id
  });
  res.json({
    success: true,
    message: 'Consignment rejection simulated'
  });
});

// Driver management endpoints
app.get('/api/admin/drivers', (req, res) => {
  writeLog('INFO', 'API_ADMIN_DRIVERS', 'Admin drivers requested');
  res.json({
    drivers: [],
    total: 0,
    message: 'No drivers available from API - using empty data'
  });
});

app.post('/api/admin/drivers/:id/approve', (req, res) => {
  writeLog('INFO', 'API_ADMIN_DRIVER_APPROVE', 'Driver approval requested', {
    driverId: req.params.id
  });
  res.json({
    success: true,
    message: 'Driver approval simulated'
  });
});

app.post('/api/admin/drivers/:id/assign', (req, res) => {
  writeLog('INFO', 'API_ADMIN_DRIVER_ASSIGN', 'Driver assignment requested', {
    driverId: req.params.id,
    consignmentId: req.body?.consignmentId
  });
  res.json({
    success: true,
    message: 'Driver assignment simulated'
  });
});

// Admin settings endpoints
app.get('/api/admin/settings', (req, res) => {
  writeLog('INFO', 'API_ADMIN_SETTINGS', 'Admin settings requested');

  // Return default settings structure
  res.json({
    success: true,
    settings: {
      fees: {
        registrationFee: 1000,
        gracePeriodDays: 7,
        penaltyRate: 0.05
      },
      system: {
        allowRegistration: true,
        maintenanceMode: false,
        maxUploadSize: 10
      },
      notifications: {
        emailEnabled: true,
        smsEnabled: true,
        pushEnabled: true
      },
      mpesa: {
        consumerKey: '',
        consumerSecret: '',
        businessShortCode: '',
        passkey: '',
        environment: 'sandbox'
      }
    }
  });
});

app.put('/api/admin/settings', (req, res) => {
  writeLog('INFO', 'API_ADMIN_SETTINGS_UPDATE', 'Admin settings update requested', {
    settingsKeys: Object.keys(req.body || {})
  });

  res.json({
    success: true,
    message: 'Settings updated successfully',
    settings: req.body
  });
});

// Registration fees endpoints
app.get('/api/admin/registration-fees/unpaid', (req, res) => {
  writeLog('INFO', 'API_ADMIN_UNPAID_FARMERS', 'Unpaid farmers requested');

  res.json({
    success: true,
    farmers: [],
    total: 0,
    message: 'No unpaid farmers available from API - using empty data'
  });
});

app.post('/api/admin/registration-fees/:farmerId/send-reminder', (req, res) => {
  writeLog('INFO', 'API_ADMIN_SEND_REMINDER', 'Payment reminder requested', {
    farmerId: req.params.farmerId
  });

  res.json({
    success: true,
    message: 'Payment reminder sent successfully'
  });
});

app.post('/api/admin/registration-fees/:farmerId/mark-paid', (req, res) => {
  writeLog('INFO', 'API_ADMIN_MARK_PAID', 'Mark as paid requested', {
    farmerId: req.params.farmerId,
    amount: req.body?.amount
  });

  res.json({
    success: true,
    message: 'Payment marked as received'
  });
});

// Orders API endpoints
app.post('/api/orders', (req, res) => {
  const orderData = req.body;

  writeLog('INFO', 'API_ORDERS_CREATE', 'Order creation requested', {
    customerPhone: orderData.customerInfo?.phone,
    itemCount: orderData.items?.length,
    totalAmount: orderData.totalAmount,
    paymentMethod: orderData.paymentMethod
  });

  // Generate order ID
  const orderId = `ZUA${Date.now()}${Math.floor(Math.random() * 1000)}`;

  // Create order response
  const order = {
    id: orderId,
    orderNumber: orderId,
    status: 'PENDING',
    paymentStatus: orderData.paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'AWAITING_PAYMENT',
    items: orderData.items,
    customerInfo: orderData.customerInfo,
    paymentMethod: orderData.paymentMethod,
    deliveryFee: orderData.deliveryFee,
    totalAmount: orderData.totalAmount,
    createdAt: new Date().toISOString(),
    estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days from now
  };

  res.json({
    success: true,
    order: order,
    message: 'Order created successfully'
  });
});

app.get('/api/orders/:orderId', (req, res) => {
  writeLog('INFO', 'API_ORDERS_GET', 'Order details requested', {
    orderId: req.params.orderId
  });

  // Return order details (this would typically come from database)
  res.json({
    success: true,
    order: {
      id: req.params.orderId,
      orderNumber: req.params.orderId,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      createdAt: new Date().toISOString(),
      estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  });
});

app.get('/api/orders', (req, res) => {
  writeLog('INFO', 'API_ORDERS_LIST', 'Customer orders requested', {
    auth: req.headers.authorization ? 'present' : 'none'
  });

  // Return customer orders (this would typically filter by user ID from token)
  // For now, return empty array since we're in production mode with only admin user
  res.json([]);
});

// Debug endpoint for troubleshooting
app.get('/debug', (req, res) => {
  const debugPath = path.join(__dirname, 'debug.html');

  writeLog('INFO', 'DEBUG_PAGE_REQUEST', 'Debug page requested');

  if (fs.existsSync(debugPath)) {
    res.sendFile(debugPath);
  } else {
    res.status(500).send('Debug page not found');
  }
});

// API test endpoint for troubleshooting
app.get('/test-api', (req, res) => {
  writeLog('INFO', 'API_TEST_PAGE_REQUEST', 'API test page requested');

  // Serve the test page directly as HTML
  res.setHeader('Content-Type', 'text/html');
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>API Test - Zuasoko</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 20px auto;
            padding: 20px;
            background-color: #f9fafb;
        }
        .test-container {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            margin-bottom: 20px;
        }
        .endpoint {
            background: #f3f4f6;
            padding: 15px;
            margin: 10px 0;
            border-radius: 6px;
            border-left: 4px solid #6b7280;
        }
        .endpoint.success {
            border-left-color: #10b981;
            background: #d1fae5;
        }
        .endpoint.error {
            border-left-color: #ef4444;
            background: #fee2e2;
        }
        .endpoint.loading {
            border-left-color: #f59e0b;
            background: #fef3c7;
        }
        .status {
            font-weight: bold;
            margin-bottom: 10px;
        }
        .response {
            background: #1f2937;
            color: #f3f4f6;
            padding: 10px;
            border-radius: 4px;
            font-family: monospace;
            font-size: 12px;
            white-space: pre-wrap;
            overflow-x: auto;
            max-height: 200px;
        }
        .test-button {
            background: #3b82f6;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 6px;
            cursor: pointer;
            margin: 5px;
        }
        .test-button:hover {
            background: #2563eb;
        }
    </style>
</head>
<body>
    <h1>🧪 Zuasoko API Test</h1>
    <p>Testing all API endpoints to verify they're working correctly.</p>
    <p><strong>Server:</strong> ${req.get('host')} | <strong>Time:</strong> ${new Date().toISOString()}</p>

    <button class="test-button" onclick="testAllEndpoints()">Test All Endpoints</button>
    <button class="test-button" onclick="clearResults()">Clear Results</button>

    <div id="test-results"></div>

    <script>
        const endpoints = [
            { url: '/api/status', name: 'Server Status' },
            { url: '/api/marketplace/products', name: 'Marketplace Products' },
            { url: '/api/marketplace/categories', name: 'Product Categories' },
            { url: '/api/admin/analytics/stats', name: 'Admin Analytics' },
            { url: '/api/admin/activity', name: 'Admin Activity' },
            { url: '/api/admin/users', name: 'Admin Users' },
            { url: '/api/orders', name: 'Orders' },
            { url: '/health', name: 'Health Check' }
        ];

        async function testEndpoint(endpoint) {
            const resultDiv = document.getElementById(\`result-\${endpoint.url.replace(/\\//g, '-')}\`);

            // Set loading state
            resultDiv.className = 'endpoint loading';
            resultDiv.innerHTML = \`
                <div class="status">🔄 Testing \${endpoint.name}...</div>
                <div class="response">Loading...</div>
            \`;

            try {
                console.log('Testing endpoint:', endpoint.url);
                const response = await fetch(endpoint.url);
                console.log('Response received:', response.status, response.statusText);

                let data;
                const contentType = response.headers.get('content-type');
                console.log('Content-Type:', contentType);

                if (contentType && contentType.includes('application/json')) {
                    data = await response.json();
                } else {
                    const text = await response.text();
                    data = { rawResponse: text.substring(0, 500) + (text.length > 500 ? '...' : '') };
                }

                if (response.ok) {
                    resultDiv.className = 'endpoint success';
                    resultDiv.innerHTML = \`
                        <div class="status">✅ \${endpoint.name} - \${response.status} OK</div>
                        <div class="response">\${JSON.stringify(data, null, 2)}</div>
                    \`;
                } else {
                    resultDiv.className = 'endpoint error';
                    resultDiv.innerHTML = \`
                        <div class="status">❌ \${endpoint.name} - \${response.status} \${response.statusText}</div>
                        <div class="response">\${JSON.stringify(data, null, 2)}</div>
                    \`;
                }
            } catch (error) {
                console.error('Error testing endpoint:', endpoint.url, error);
                resultDiv.className = 'endpoint error';
                resultDiv.innerHTML = \`
                    <div class="status">❌ \${endpoint.name} - Network Error</div>
                    <div class="response">Error: \${error.message}</div>
                \`;
            }
        }

        async function testAllEndpoints() {
            const resultsDiv = document.getElementById('test-results');

            // Create result containers
            resultsDiv.innerHTML = endpoints.map(endpoint => \`
                <div class="test-container">
                    <div id="result-\${endpoint.url.replace(/\\//g, '-')}" class="endpoint loading">
                        <div class="status">⏳ Waiting to test \${endpoint.name}...</div>
                    </div>
                </div>
            \`).join('');

            // Test endpoints one by one
            for (const endpoint of endpoints) {
                await testEndpoint(endpoint);
                // Small delay between tests
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }

        function clearResults() {
            document.getElementById('test-results').innerHTML = '';
        }

        // Auto-run tests when page loads
        window.addEventListener('load', function() {
            console.log('API test page loaded');
            setTimeout(testAllEndpoints, 1000);
        });
    </script>
</body>
</html>
  `);
});

// Profile management endpoints
app.get('/api/profile', (req, res) => {
  writeLog('INFO', 'API_PROFILE_GET', 'Profile requested');

  // Return user profile (would get from token in production)
  res.json({
    success: true,
    profile: {
      id: 'admin-1',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@zuasoko.com',
      phone: '+254722241745',
      county: 'Nairobi'
    }
  });
});

app.put('/api/profile', (req, res) => {
  writeLog('INFO', 'API_PROFILE_UPDATE', 'Profile update requested', {
    fields: Object.keys(req.body || {})
  });

  // Update user profile (would save to database in production)
  res.json({
    success: true,
    message: 'Profile updated successfully',
    profile: req.body
  });
});

// Payments API endpoints
app.post('/api/payments/stk-push', (req, res) => {
  const { phone, amount, orderId } = req.body;

  writeLog('INFO', 'API_PAYMENTS_STK', 'STK push requested', {
    phone: phone,
    amount: amount,
    orderId: orderId
  });

  // Generate transaction ID
  const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;

  // Simulate STK push response
  res.json({
    success: true,
    message: 'STK push sent successfully',
    transactionId: transactionId,
    checkoutRequestId: `CHK${Date.now()}`,
    responseCode: '0',
    responseDescription: 'Accept the request sent to your phone and enter your M-Pesa PIN to complete the payment'
  });
});

app.get('/api/payments/status/:transactionId', (req, res) => {
  writeLog('INFO', 'API_PAYMENTS_STATUS', 'Payment status requested', {
    transactionId: req.params.transactionId
  });

  // Simulate payment status check
  const status = Math.random() > 0.3 ? 'COMPLETED' : 'PENDING'; // 70% success rate for demo

  res.json({
    success: true,
    status: status,
    transactionId: req.params.transactionId,
    amount: 1000, // Demo amount
    mpesaReceiptNumber: status === 'COMPLETED' ? `MP${Date.now()}` : null,
    resultDesc: status === 'COMPLETED' ? 'Payment completed successfully' : 'Payment is being processed'
  });
});

app.post('/api/payments/callback', (req, res) => {
  writeLog('INFO', 'API_PAYMENTS_CALLBACK', 'Payment callback received', {
    body: req.body
  });

  // Handle M-Pesa callback (this would update order status in database)
  res.json({
    success: true,
    message: 'Callback processed'
  });
});

// Removed duplicate fallback route - using the one at the end of file

// Global error handler
app.use((error, req, res, next) => {
  writeLog('ERROR', 'GLOBAL_ERROR', 'Unhandled application error', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method
  });

  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong',
    timestamp: new Date().toISOString()
  });
});

// Process error handlers
process.on('uncaughtException', (error) => {
  writeLog('FATAL', 'UNCAUGHT_EXCEPTION', 'Uncaught exception occurred', {
    error: error.message,
    stack: error.stack
  });
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  writeLog('FATAL', 'UNHANDLED_REJECTION', 'Unhandled promise rejection', {
    reason: reason,
    promise: promise
  });
});

// Graceful shutdown
// Production security headers
if (IS_PRODUCTION) {
  app.use((req, res, next) => {
    // Security headers for production
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

    // HTTPS redirect if behind a proxy
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`);
      return;
    }

    next();
  });
}

// Graceful shutdown handlers
// Fallback route for React app (SPA routing)
// This must be the LAST route - catch all unmatched routes EXCEPT API routes and serve index.html
app.get('*', (req, res) => {
  // Don't intercept API routes, let them return 404 if not found
  if (req.url.startsWith('/api/') || req.url.startsWith('/health') || req.url.startsWith('/debug') || req.url.startsWith('/test-api')) {
    writeLog('WARN', 'API_404', `API endpoint not found: ${req.url}`);
    return res.status(404).json({
      error: 'API endpoint not found',
      path: req.url,
      timestamp: new Date().toISOString(),
      availableEndpoints: [
        '/api/status',
        '/api/marketplace/products',
        '/api/marketplace/categories',
        '/api/admin/analytics/stats',
        '/api/admin/users',
        '/api/orders',
        '/health',
        '/debug'
      ]
    });
  }

  // Serve React app for non-API routes
  const indexPath = path.join(__dirname, 'dist', 'index.html');

  writeLog('INFO', 'SPA_FALLBACK', `Serving React app for route: ${req.url}`, {
    originalUrl: req.originalUrl,
    userAgent: req.get('User-Agent')
  });

  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    writeLog('ERROR', 'INDEX_HTML_NOT_FOUND', 'index.html not found in dist directory');
    res.status(500).send(`
      <html>
        <head><title>Zuasoko - Build Required</title></head>
        <body style="font-family: Arial, sans-serif; padding: 40px; text-align: center;">
          <h1>🔧 Build Required</h1>
          <p>The React application needs to be built first.</p>
          <p>Please run: <code>npm run build</code></p>
          <hr>
          <small>Zuasoko Server - ${new Date().toISOString()}</small>
        </body>
      </html>
    `);
  }
});

process.on('SIGTERM', () => {
  writeLog('INFO', 'SHUTDOWN', 'SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  writeLog('INFO', 'SHUTDOWN', 'SIGINT received, shutting down gracefully');
  process.exit(0);
});

app.listen(PORT, async () => {
  writeLog('SUCCESS', 'SERVER_START', `🚀 Zuasoko server running on port ${PORT}`, {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
    url: process.env.APP_URL || `http://localhost:${PORT}`,
    pid: process.pid,
    nodeVersion: process.version
  });

  // Initialize database
  try {
    await initDatabase();
    await seedProducts();
    writeLog('SUCCESS', 'DATABASE_READY', 'Database initialized and ready');
  } catch (error) {
    writeLog('ERROR', 'DATABASE_INIT_FAILED', 'Failed to initialize database', {
      error: error.message
    });
  }
});

export default app;
