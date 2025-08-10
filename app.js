#!/usr/bin/env node

/**
 * CommonJS Entry Point for Zuasoko Application
 * This file provides compatibility with hosting environments that use require()
 * while the main application uses ES modules (import/export)
 */

// CommonJS compatibility wrapper
async function startApp() {
  try {
    console.log('🚀 Starting Zuasoko application...');
    console.log('📦 Loading ES module...');
    
    // Dynamically import the ES module
    const { default: app } = await import('./index.js');
    
    console.log('✅ Application loaded successfully');
    
    // The app is already started in index.js, so we just need to export it
    // for hosting environments that expect a module.exports
    if (typeof module !== 'undefined' && module.exports) {
      module.exports = app;
    }
    
    return app;
  } catch (error) {
    console.error('❌ Failed to start application:', error);
    process.exit(1);
  }
}

// Start the application
startApp().catch(error => {
  console.error('❌ Fatal error starting application:', error);
  process.exit(1);
});

// Export for CommonJS environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = startApp;
}
