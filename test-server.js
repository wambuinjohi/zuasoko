#!/usr/bin/env node

/**
 * Minimal Test Server for Debugging
 * This file creates a simple server to test if basic functionality works
 */

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

console.log('🧪 Starting Test Server for Zuasoko');
console.log('📅 Time:', new Date().toISOString());
console.log('🔗 Port:', PORT);
console.log('📁 Directory:', process.cwd());

// Basic middleware
app.use(express.json());
app.use(express.static(path.join(process.cwd(), 'dist')));

// Test API endpoints
app.get('/api/test', (req, res) => {
  console.log('✅ API test endpoint called');
  res.json({
    status: 'success',
    message: 'Test API endpoint working',
    timestamp: new Date().toISOString(),
    server: 'test-server.js'
  });
});

app.get('/api/status', (req, res) => {
  console.log('✅ API status endpoint called');
  res.json({
    status: 'ok',
    message: 'Zuasoko API is running (test mode)',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    server: 'test-server.js'
  });
});

// Simple test page
app.get('/test', (req, res) => {
  console.log('✅ Test page requested');
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Zuasoko Test Server</title>
        <style>
            body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
            .test { background: #f0f9ff; padding: 15px; margin: 10px 0; border-radius: 8px; }
            .success { background: #d1fae5; color: #065f46; }
            .button { background: #3b82f6; color: white; padding: 10px 20px; border: none; border-radius: 6px; cursor: pointer; margin: 5px; }
        </style>
    </head>
    <body>
        <h1>🧪 Zuasoko Test Server</h1>
        <p><strong>Server:</strong> test-server.js</p>
        <p><strong>Time:</strong> ${new Date().toISOString()}</p>
        <p><strong>Environment:</strong> ${process.env.NODE_ENV}</p>
        
        <div class="test success">
            ✅ Server is running correctly!
        </div>
        
        <button class="button" onclick="testAPI()">Test API</button>
        <button class="button" onclick="window.location.href='/api/status'">API Status</button>
        
        <div id="results"></div>
        
        <script>
            async function testAPI() {
                try {
                    const response = await fetch('/api/test');
                    const data = await response.json();
                    document.getElementById('results').innerHTML = 
                        '<div class="test success"><h3>API Test Result:</h3><pre>' + 
                        JSON.stringify(data, null, 2) + '</pre></div>';
                } catch (error) {
                    document.getElementById('results').innerHTML = 
                        '<div class="test" style="background: #fee2e2; color: #991b1b;"><h3>API Test Error:</h3><p>' + 
                        error.message + '</p></div>';
                }
            }
        </script>
    </body>
    </html>
  `);
});

// Fallback for React app (only for non-API routes)
app.get('*', (req, res) => {
  if (req.url.startsWith('/api/')) {
    console.log('❌ API endpoint not found:', req.url);
    return res.status(404).json({
      error: 'API endpoint not found',
      path: req.url,
      server: 'test-server.js'
    });
  }
  
  const indexPath = path.join(process.cwd(), 'dist', 'index.html');
  if (fs.existsSync(indexPath)) {
    console.log('📄 Serving React app for:', req.url);
    res.sendFile(indexPath);
  } else {
    console.log('❌ React app not found, serving simple page');
    res.send(`
      <html>
        <body style="font-family: Arial; text-align: center; padding: 50px;">
          <h1>🔧 Zuasoko Server</h1>
          <p>React app not built. Run: <code>npm run build</code></p>
          <p><a href="/test">Go to Test Page</a></p>
        </body>
      </html>
    `);
  }
});

// Start server
app.listen(PORT, () => {
  console.log('🎉 Test server running successfully!');
  console.log('🌐 Access at: http://localhost:' + PORT);
  console.log('🧪 Test page: http://localhost:' + PORT + '/test');
  console.log('📊 API status: http://localhost:' + PORT + '/api/status');
});
