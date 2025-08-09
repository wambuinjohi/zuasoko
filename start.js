#!/usr/bin/env node

/**
 * Diagnostic Server Entry Point for Zuasoko
 * This file provides comprehensive logging and error handling
 * to diagnose and fix hosting environment issues
 */

const fs = require('fs');
const path = require('path');

// Enhanced logging with timestamps
function log(level, message, data = null) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] [${level}] ${message}`;
  
  console.log(logEntry);
  if (data) {
    console.log(JSON.stringify(data, null, 2));
  }
  
  // Also write to a log file
  try {
    const logFile = path.join(process.cwd(), 'startup.log');
    const logLine = logEntry + (data ? '\n' + JSON.stringify(data, null, 2) : '') + '\n';
    fs.appendFileSync(logFile, logLine);
  } catch (err) {
    console.error('Failed to write to log file:', err.message);
  }
}

function success(message, data = null) {
  log('SUCCESS', '✅ ' + message, data);
}

function error(message, data = null) {
  log('ERROR', '❌ ' + message, data);
}

function info(message, data = null) {
  log('INFO', 'ℹ️ ' + message, data);
}

function warning(message, data = null) {
  log('WARN', '⚠️ ' + message, data);
}

async function diagnosticStartup() {
  try {
    info('Starting Zuasoko Diagnostic Server');
    info('Timestamp: ' + new Date().toISOString());
    
    // System information
    const systemInfo = {
      nodeVersion: process.version,
      platform: process.platform,
      architecture: process.arch,
      workingDirectory: process.cwd(),
      environmentVariables: {
        NODE_ENV: process.env.NODE_ENV,
        PORT: process.env.PORT,
        APP_DOMAIN: process.env.APP_DOMAIN,
        APP_URL: process.env.APP_URL
      }
    };
    
    info('System Information', systemInfo);
    
    // Check critical files
    const criticalFiles = [
      'package.json',
      'index.js',
      'dist/index.html',
      'dist/assets'
    ];
    
    const fileStatus = {};
    
    for (const file of criticalFiles) {
      const filePath = path.join(process.cwd(), file);
      const exists = fs.existsSync(filePath);
      fileStatus[file] = {
        exists,
        path: filePath
      };
      
      if (exists) {
        try {
          const stats = fs.statSync(filePath);
          fileStatus[file].isDirectory = stats.isDirectory();
          fileStatus[file].size = stats.isDirectory() ? 'directory' : stats.size;
          fileStatus[file].modified = stats.mtime.toISOString();
        } catch (err) {
          fileStatus[file].error = err.message;
        }
      }
    }
    
    info('File Status Check', fileStatus);
    
    // Check package.json
    if (fileStatus['package.json'].exists) {
      try {
        const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
        info('Package.json Info', {
          name: packageJson.name,
          version: packageJson.version,
          type: packageJson.type,
          main: packageJson.main,
          scripts: packageJson.scripts
        });
      } catch (err) {
        error('Failed to read package.json', { error: err.message });
      }
    }
    
    // Check dist directory contents
    if (fileStatus['dist/index.html'].exists) {
      try {
        const distContents = fs.readdirSync('dist');
        info('Dist Directory Contents', distContents);
        
        // Check if assets directory exists and list its contents
        const assetsPath = path.join('dist', 'assets');
        if (fs.existsSync(assetsPath)) {
          const assetsContents = fs.readdirSync(assetsPath);
          info('Assets Directory Contents', assetsContents);
        }
      } catch (err) {
        error('Failed to read dist directory', { error: err.message });
      }
    }
    
    // Now try to start the actual application
    info('Attempting to import and start the main application...');
    
    const appModule = await import('./index.js');
    
    if (appModule.default) {
      success('ES Module imported successfully');
      success('Application should be running');
      
      // Log that the server is ready
      setTimeout(() => {
        info('Server startup complete - checking if server is responsive...');
      }, 2000);
      
    } else {
      error('ES Module imported but no default export found');
    }
    
  } catch (startupError) {
    error('Failed to start application', {
      message: startupError.message,
      stack: startupError.stack,
      name: startupError.name
    });
    
    // Additional debugging for common issues
    if (startupError.message.includes('Cannot resolve')) {
      warning('Module resolution error detected');
      info('This usually means a dependency is missing or incorrectly installed');
      info('Try running: npm install');
    }
    
    if (startupError.message.includes('useState')) {
      warning('React hooks error detected');
      info('This usually means React is not properly bundled or imported');
      info('Check if dist/assets contains React bundle files');
    }
    
    if (startupError.message.includes('ENOENT')) {
      warning('File not found error detected');
      info('Check if all required files are uploaded to the server');
    }
    
    process.exit(1);
  }
}

// Handle process signals
process.on('SIGTERM', () => {
  info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

process.on('uncaughtException', (err) => {
  error('Uncaught Exception', {
    message: err.message,
    stack: err.stack,
    name: err.name
  });
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  error('Unhandled Rejection', {
    reason: reason,
    promise: promise
  });
  process.exit(1);
});

// Start the diagnostic process
diagnosticStartup();
