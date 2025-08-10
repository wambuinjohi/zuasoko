#!/usr/bin/env node

/**
 * Production Build Script for Zuasoko
 * Prepares the application for deployment to app.zuasoko.com
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'cyan') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) {
  log(`✅ ${message}`, 'green');
}

function error(message) {
  log(`❌ ${message}`, 'red');
  process.exit(1);
}

function warning(message) {
  log(`⚠️ ${message}`, 'yellow');
}

function info(message) {
  log(`ℹ️ ${message}`, 'blue');
}

async function main() {
  log('🚀 Building Zuasoko for Production Deployment', 'magenta');
  log('='.repeat(50), 'magenta');

  try {
    // 1. Check Node.js version
    info('Checking Node.js version...');
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.split('.')[0].substring(1));
    
    if (majorVersion < 18) {
      error(`Node.js version ${nodeVersion} is not supported. Please use Node.js 18+`);
    }
    
    success(`Node.js version ${nodeVersion} ✓`);

    // 2. Clean existing build
    info('Cleaning existing build...');
    try {
      if (fs.existsSync('dist')) {
        fs.rmSync('dist', { recursive: true, force: true });
      }
      success('Cleaned existing build directory');
    } catch (err) {
      warning('Could not clean build directory:', err.message);
    }

    // 3. Install production dependencies
    info('Installing production dependencies...');
    try {
      execSync('npm ci --only=production', { 
        stdio: 'inherit',
        cwd: __dirname
      });
      success('Production dependencies installed');
    } catch (err) {
      error('Failed to install dependencies: ' + err.message);
    }

    // 4. Install dev dependencies for build
    info('Installing development dependencies for build...');
    try {
      execSync('npm install', { 
        stdio: 'inherit',
        cwd: __dirname
      });
      success('Development dependencies installed');
    } catch (err) {
      error('Failed to install dev dependencies: ' + err.message);
    }

    // 5. Run TypeScript type checking
    info('Running TypeScript type checking...');
    try {
      execSync('npm run type-check', { 
        stdio: 'inherit',
        cwd: __dirname
      });
      success('TypeScript type checking passed');
    } catch (err) {
      warning('TypeScript type checking had issues, continuing...');
    }

    // 6. Build frontend
    info('Building frontend application...');
    try {
      execSync('npm run build', { 
        stdio: 'inherit',
        cwd: __dirname
      });
      success('Frontend build completed');
    } catch (err) {
      error('Frontend build failed: ' + err.message);
    }

    // 7. Verify build output
    info('Verifying build output...');
    const distPath = path.join(__dirname, 'dist');
    const indexPath = path.join(distPath, 'index.html');
    
    if (!fs.existsSync(distPath)) {
      error('Build directory not found');
    }
    
    if (!fs.existsSync(indexPath)) {
      error('index.html not found in build directory');
    }
    
    const distSize = getDirSize(distPath);
    success(`Build verification passed (${formatBytes(distSize)})`);

    // 8. Create necessary directories
    info('Creating necessary directories...');
    const directories = ['logs', 'uploads'];
    
    directories.forEach(dir => {
      const dirPath = path.join(__dirname, dir);
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        success(`Created ${dir} directory`);
      }
    });

    // 9. Setup production environment
    info('Setting up production environment...');
    const prodEnvPath = path.join(__dirname, '.env.production.zuasoko');
    const targetEnvPath = path.join(__dirname, '.env.production');
    
    if (fs.existsSync(prodEnvPath)) {
      fs.copyFileSync(prodEnvPath, targetEnvPath);
      success('Production environment configured');
    } else {
      warning('Production environment file not found, using defaults');
    }

    // 10. Create deployment package info
    info('Creating deployment package info...');
    const packageInfo = {
      name: 'zuasoko-production',
      version: '1.0.0',
      buildDate: new Date().toISOString(),
      nodeVersion: process.version,
      domain: 'app.zuasoko.com',
      buildSize: formatBytes(distSize),
      files: {
        server: 'index.js',
        frontend: 'dist/',
        logs: 'logs/',
        uploads: 'uploads/'
      },
      adminCredentials: {
        phone: '+254722241745',
        password: 'password123'
      },
      urls: {
        app: 'https://app.zuasoko.com',
        admin: 'https://app.zuasoko.com/login',
        api: 'https://app.zuasoko.com/api/status',
        health: 'https://app.zuasoko.com/health'
      }
    };

    fs.writeFileSync(
      path.join(__dirname, 'deployment-info.json'),
      JSON.stringify(packageInfo, null, 2)
    );
    success('Deployment package info created');

    // 11. Run basic server test
    info('Testing server startup...');
    try {
      // Set production environment for test
      const env = { ...process.env, NODE_ENV: 'production', PORT: '5001' };
      
      // Start server in background and test it
      const { spawn } = await import('child_process');
      const serverProcess = spawn('node', ['index.js'], { 
        env,
        stdio: 'pipe',
        detached: false
      });
      
      // Give server time to start
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Test if server is responsive
      try {
        const response = await fetch('http://localhost:5001/health');
        if (response.ok) {
          success('Server startup test passed');
        } else {
          warning('Server started but health check failed');
        }
      } catch (err) {
        warning('Could not test server health endpoint');
      }
      
      // Kill test server
      serverProcess.kill();
    } catch (err) {
      warning('Server test skipped: ' + err.message);
    }

    // 12. Generate deployment summary
    log('\n' + '='.repeat(50), 'magenta');
    log('🎉 PRODUCTION BUILD COMPLETED!', 'green');
    log('='.repeat(50), 'magenta');
    
    log('\n📊 Build Summary:', 'cyan');
    log(`   • Frontend size: ${formatBytes(distSize)}`, 'white');
    log(`   • Build time: ${new Date().toLocaleString()}`, 'white');
    log(`   • Node.js version: ${process.version}`, 'white');
    log(`   • Target domain: app.zuasoko.com`, 'white');
    
    log('\n🚀 Ready for Deployment:', 'cyan');
    log(`   • Upload all files to your server`, 'white');
    log(`   • Run: npm start`, 'white');
    log(`   • Access: https://app.zuasoko.com`, 'white');
    
    log('\n🔐 Admin Access:', 'cyan');
    log(`   • Phone: +254722241745`, 'white');
    log(`   • Password: password123`, 'white');
    log(`   • URL: https://app.zuasoko.com/login`, 'white');
    
    log('\n📁 Important Files:', 'cyan');
    log(`   • Server: index.js`, 'white');
    log(`   • Frontend: dist/`, 'white');
    log(`   • Config: .env.production`, 'white');
    log(`   • Logs: logs/`, 'white');
    
    log('\n✅ Your application is ready for production!', 'green');

  } catch (err) {
    error('Build process failed: ' + err.message);
  }
}

// Helper functions
function getDirSize(dirPath) {
  let size = 0;
  
  function addSize(itemPath) {
    const stat = fs.statSync(itemPath);
    if (stat.isFile()) {
      size += stat.size;
    } else if (stat.isDirectory()) {
      const items = fs.readdirSync(itemPath);
      items.forEach(item => {
        addSize(path.join(itemPath, item));
      });
    }
  }
  
  try {
    addSize(dirPath);
  } catch (err) {
    // Ignore errors
  }
  
  return size;
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Run the build process
main().catch(err => {
  error('Unexpected error: ' + err.message);
});
