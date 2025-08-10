#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function execCommand(command, description) {
  log(`\n📋 ${description}...`, 'blue');
  try {
    execSync(command, { stdio: 'inherit' });
    log(`✅ ${description} completed`, 'green');
  } catch (error) {
    log(`❌ ${description} failed`, 'red');
    throw error;
  }
}

async function buildAndroidAPK() {
  log('🚀 Building Zuasoko Android APK...', 'cyan');
  
  try {
    // 1. Build the web app
    execCommand('npm run build', 'Building web application');
    
    // 2. Initialize Capacitor if not already done
    if (!fs.existsSync('capacitor.config.ts')) {
      log('❌ Capacitor config not found', 'red');
      process.exit(1);
    }
    
    // 3. Initialize Capacitor
    try {
      execCommand('npx cap init "Zuasoko" "com.zuasoko.app"', 'Initializing Capacitor project');
    } catch (error) {
      log('ℹ️ Capacitor already initialized', 'yellow');
    }
    
    // 4. Add Android platform
    try {
      execCommand('npx cap add android', 'Adding Android platform');
    } catch (error) {
      log('ℹ️ Android platform already added', 'yellow');
    }
    
    // 5. Copy web assets
    execCommand('npx cap copy android', 'Copying web assets to Android');
    
    // 6. Sync Capacitor
    execCommand('npx cap sync android', 'Syncing Capacitor with Android');
    
    // 7. Create a basic Android manifest
    const androidDir = 'android';
    const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
    
    if (fs.existsSync(androidDir)) {
      // Create basic keystore for signing (development only)
      createDevKeystore();
      
      // Build APK
      execCommand('cd android && ./gradlew assembleDebug', 'Building debug APK');
      
      // Copy APK to public directory for download
      const apkSource = path.join(androidDir, 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
      const apkDest = path.join('public', 'zuasoko-app.apk');
      
      if (fs.existsSync(apkSource)) {
        fs.copyFileSync(apkSource, apkDest);
        log(`✅ APK copied to ${apkDest}`, 'green');
        
        // Get APK size
        const stats = fs.statSync(apkDest);
        const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
        
        log(`\n🎉 Android APK built successfully!`, 'green');
        log(`📱 APK Location: ${apkDest}`, 'cyan');
        log(`📊 APK Size: ${fileSizeInMB} MB`, 'cyan');
        log(`🌐 Download URL: https://app.zuasoko.com/zuasoko-app.apk`, 'cyan');
        
        return apkDest;
      } else {
        log('❌ APK not found after build', 'red');
        return null;
      }
    } else {
      log('❌ Android directory not found', 'red');
      return null;
    }
    
  } catch (error) {
    log(`❌ Android build failed: ${error.message}`, 'red');
    log('\n💡 Alternative: Creating PWA manifest for mobile installation...', 'yellow');
    createPWAManifest();
    return null;
  }
}

function createDevKeystore() {
  const keystorePath = path.join('android', 'app', 'release-key.keystore');
  
  if (!fs.existsSync(keystorePath)) {
    try {
      execCommand(
        `keytool -genkey -v -keystore ${keystorePath} -alias zuasoko-release -keyalg RSA -keysize 2048 -validity 10000 -storepass zuasoko123 -keypass zuasoko123 -dname "CN=Zuasoko, OU=Agriculture, O=Zuasoko Ltd, L=Nairobi, S=Nairobi, C=KE"`,
        'Creating development keystore'
      );
    } catch (error) {
      log('⚠️ Could not create keystore, using debug build', 'yellow');
    }
  }
}

function createPWAManifest() {
  const manifest = {
    name: 'Zuasoko - Agricultural Platform',
    short_name: 'Zuasoko',
    description: 'Connect farmers directly with customers',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#22c55e',
    orientation: 'portrait',
    categories: ['agriculture', 'marketplace', 'business'],
    lang: 'en-US',
    icons: [
      {
        src: '/icons/icon-72x72.png',
        sizes: '72x72',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-96x96.png',
        sizes: '96x96',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-128x128.png',
        sizes: '128x128',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-144x144.png',
        sizes: '144x144',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-152x152.png',
        sizes: '152x152',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-384x384.png',
        sizes: '384x384',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable any'
      }
    ]
  };
  
  // Ensure public directory exists
  if (!fs.existsSync('public')) {
    fs.mkdirSync('public', { recursive: true });
  }
  
  fs.writeFileSync('public/manifest.json', JSON.stringify(manifest, null, 2));
  log('✅ PWA manifest created', 'green');
  
  // Create service worker for PWA
  const serviceWorker = `
const CACHE_NAME = 'zuasoko-v1';
const urlsToCache = [
  '/',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});
  `;
  
  fs.writeFileSync('public/sw.js', serviceWorker.trim());
  log('✅ Service worker created for PWA', 'green');
  
  log('\n📱 PWA ready for mobile installation!', 'green');
  log('🌐 Users can install from: https://app.zuasoko.com', 'cyan');
}

// Run the build
buildAndroidAPK().then((apkPath) => {
  if (apkPath) {
    log('\n🎯 Next steps:', 'blue');
    log(`1. Upload ${apkPath} to your server`, 'cyan');
    log('2. Users can download from: https://app.zuasoko.com/zuasoko-app.apk', 'cyan');
    log('3. Enable "Install from unknown sources" on Android devices', 'cyan');
  } else {
    log('\n🎯 PWA Installation:', 'blue');
    log('1. Visit https://app.zuasoko.com on mobile browser', 'cyan');
    log('2. Look for "Add to Home Screen" option', 'cyan');
    log('3. App will install as native-like experience', 'cyan');
  }
}).catch((error) => {
  log(`❌ Build process failed: ${error.message}`, 'red');
  process.exit(1);
});
