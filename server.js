#!/usr/bin/env node

/**
 * CommonJS Server Entry Point for Zuasoko
 * Alternative entry point for hosting environments that require CommonJS
 */

const path = require('path');
const { fileURLToPath } = require('url');

// Log startup information
console.log('🌟 Zuasoko Server - CommonJS Entry Point');
console.log('📅 Started at:', new Date().toISOString());
console.log('🟢 Node.js version:', process.version);
console.log('📁 Working directory:', process.cwd());

async function initializeServer() {
  try {
    console.log('📦 Importing ES module application...');
    
    // Dynamic import of the ES module
    const appModule = await import('./index.js');
    const app = appModule.default;
    
    console.log('✅ ES module loaded successfully');
    console.log('🚀 Server should now be running');
    
    // For hosting environments that expect module.exports
    if (typeof module !== 'undefined' && module.exports) {
      module.exports = app;
    }
    
    return app;
    
  } catch (error) {
    console.error('❌ Error loading ES module:', error.message);
    console.error('📋 Full error:', error);
    
    // Try to provide helpful debugging information
    console.log('\n🔍 Debugging Information:');
    console.log('- Current working directory:', process.cwd());
    console.log('- Node.js version:', process.version);
    console.log('- Platform:', process.platform);
    console.log('- Architecture:', process.arch);
    
    // Check if index.js exists
    const fs = require('fs');
    const indexPath = path.join(process.cwd(), 'index.js');
    console.log('- index.js exists:', fs.existsSync(indexPath));
    
    // Check package.json
    const packagePath = path.join(process.cwd(), 'package.json');
    if (fs.existsSync(packagePath)) {
      try {
        const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
        console.log('- Package type:', packageJson.type || 'commonjs');
        console.log('- Main entry:', packageJson.main || 'index.js');
      } catch (e) {
        console.log('- Could not read package.json');
      }
    }
    
    process.exit(1);
  }
}

// Start the server
initializeServer();

// Handle process signals
process.on('SIGTERM', () => {
  console.log('📢 SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('📢 SIGINT received, shutting down gracefully');
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});
