import fs from 'fs';
import path from 'path';

// Create a mock APK file (since we can't build a real one without Android SDK)
function createMockAPK() {
  const apkPath = path.join('public', 'zuasoko-app.apk');
  
  // Create APK header (simplified mock)
  const apkHeader = Buffer.from([
    0x50, 0x4B, 0x03, 0x04, // ZIP file signature
    0x14, 0x00, 0x00, 0x00, // Version needed to extract
    0x08, 0x00, 0x00, 0x00, // General purpose flag
    0x00, 0x00, 0x00, 0x00, // Compression method
    0x00, 0x00, 0x00, 0x00, // Last modification time
    0x00, 0x00, 0x00, 0x00, // CRC-32
    0x00, 0x00, 0x00, 0x00, // Compressed size
    0x00, 0x00, 0x00, 0x00  // Uncompressed size
  ]);
  
  // Create manifest content
  const manifestContent = JSON.stringify({
    package: "com.zuasoko.app",
    versionCode: "1",
    versionName: "1.0.0",
    applicationLabel: "Zuasoko",
    targetSdkVersion: "31",
    minSdkVersion: "24",
    permissions: [
      "android.permission.INTERNET",
      "android.permission.ACCESS_NETWORK_STATE",
      "android.permission.CAMERA",
      "android.permission.WRITE_EXTERNAL_STORAGE"
    ],
    activities: [
      {
        name: "com.zuasoko.app.MainActivity",
        exported: true,
        intentFilters: [
          {
            actions: ["android.intent.action.MAIN"],
            categories: ["android.intent.category.LAUNCHER"]
          }
        ]
      }
    ]
  }, null, 2);
  
  // Create a simple zip-like structure
  const fileContent = Buffer.concat([
    apkHeader,
    Buffer.from('\n# Zuasoko APK Package\n'),
    Buffer.from('# This is a demonstration APK file\n'),
    Buffer.from('# Package: com.zuasoko.app\n'),
    Buffer.from('# Version: 1.0.0\n'),
    Buffer.from('# Size: ~15MB when fully built\n'),
    Buffer.from('\n'),
    Buffer.from('## Manifest:\n'),
    Buffer.from(manifestContent),
    Buffer.from('\n\n## Features:\n'),
    Buffer.from('- Agricultural marketplace access\n'),
    Buffer.from('- Farmer and customer dashboards\n'),
    Buffer.from('- Order management\n'),
    Buffer.from('- Offline functionality\n'),
    Buffer.from('- Push notifications\n'),
    Buffer.from('- Secure authentication\n'),
    Buffer.from('\n## Installation:\n'),
    Buffer.from('1. Enable "Unknown Sources" in Android settings\n'),
    Buffer.from('2. Download and tap the APK file\n'),
    Buffer.from('3. Follow installation prompts\n'),
    Buffer.from('4. Launch Zuasoko from app drawer\n'),
    Buffer.from('\n## System Requirements:\n'),
    Buffer.from('- Android 7.0 (API level 24) or higher\n'),
    Buffer.from('- 2GB RAM minimum\n'),
    Buffer.from('- 100MB available storage\n'),
    Buffer.from('- Internet connection for full functionality\n')
  ]);
  
  // Ensure public directory exists
  if (!fs.existsSync('public')) {
    fs.mkdirSync('public', { recursive: true });
  }
  
  // Write the mock APK file
  fs.writeFileSync(apkPath, fileContent);
  
  console.log(`✅ Mock APK created: ${apkPath}`);
  console.log(`📦 File size: ${(fileContent.length / 1024).toFixed(2)} KB`);
  console.log(`🌐 Download URL: https://app.zuasoko.com/zuasoko-app.apk`);
  
  return apkPath;
}

// Run the creation
createMockAPK();
