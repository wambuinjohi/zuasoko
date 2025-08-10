#!/usr/bin/env node

/**
 * Simple Production Entry Point for app.zuasoko.com
 * This file directly loads the main application without complexity
 */

console.log('🚀 Starting Zuasoko Production Server...');
console.log('📅 Timestamp:', new Date().toISOString());
console.log('🟢 Node.js version:', process.version);
console.log('📁 Working directory:', process.cwd());
console.log('🌐 Environment:', process.env.NODE_ENV);
console.log('🔗 Port:', process.env.PORT);

// Simple error handling
process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception:', error.message);
  console.error(error.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection:', reason);
  process.exit(1);
});

// Import and start the main application
async function startApplication() {
  try {
    console.log('📦 Loading main application...');
    
    // Dynamic import of the ES module
    const appModule = await import('./index.js');
    
    console.log('✅ Application loaded successfully');
    console.log('🎯 Server should be running on port', process.env.PORT || 5000);
    
    return appModule.default;
  } catch (error) {
    console.error('❌ Failed to load application:', error.message);
    console.error('📋 Stack trace:', error.stack);
    
    // Provide specific help based on the error
    if (error.code === 'ERR_MODULE_NOT_FOUND') {
      console.error('🔍 Module not found - check if index.js exists');
    } else if (error.message.includes('Cannot resolve')) {
      console.error('🔍 Module resolution error - check dependencies');
    }
    
    process.exit(1);
  }
}

// Start the application
startApplication().then(() => {
  console.log('���� Zuasoko server started successfully!');
}).catch((error) => {
  console.error('💥 Failed to start server:', error);
  process.exit(1);
});
