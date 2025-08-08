# 🔧 Hosting Environment Setup Guide

## ⚠️ ES Module Compatibility Issue

**Problem**: Your hosting environment (LiteSpeed Web Server) is trying to `require()` an ES module, which is not supported.

**Error**: `Error [ERR_REQUIRE_ESM]: require() of ES Module ... not supported`

## ✅ Solutions Provided

### Option 1: Use CommonJS Entry Point (Recommended)

**Set your hosting panel startup file to**: `server.js`

This file provides CommonJS compatibility while importing the ES module internally.

### Option 2: Alternative CommonJS Entry

**Alternative startup file**: `app.js`

Simpler CommonJS wrapper if server.js doesn't work.

### Option 3: Update Hosting Panel Settings

In your hosting control panel, try these configurations:

#### Configuration A (Recommended)
```
Startup File: server.js
Node.js Version: 18+
Environment: production
Port: 5000
```

#### Configuration B
```
Startup File: app.js
Node.js Version: 18+
Environment: production
Port: 5000
```

#### Configuration C (Fallback)
```
Startup File: index.js
Node.js Version: 20+ (if available)
Module Type: ES Module
Environment: production
Port: 5000
```

## 🚀 Step-by-Step Fix

### 1. Update Hosting Panel
1. Log into your hosting control panel
2. Navigate to Node.js settings
3. Change "Startup File" from `index.js` to `server.js`
4. Save changes
5. Restart the application

### 2. Verify Environment Variables
Ensure these are set in your hosting panel:
```
NODE_ENV=production
PORT=5000
APP_DOMAIN=app.zuasoko.com
APP_URL=https://app.zuasoko.com
```

### 3. Test the Application
1. Restart your Node.js application
2. Visit: https://app.zuasoko.com
3. Check logs for startup messages
4. Test admin login: +254722241745 / password123

## 📋 Hosting Panel Settings Summary

### LiteSpeed Web Server / cPanel Settings:
```
Application Root: /home/caeybwbb/app.zuasoko.com
Startup File: server.js
Node.js Version: 18.20.3 (or 20.x if available)
Package Manager: npm
Environment: production
Port: 5000
```

### Environment Variables:
```
NODE_ENV=production
PORT=5000
APP_DOMAIN=app.zuasoko.com
APP_URL=https://app.zuasoko.com
```

## 🔍 Troubleshooting

### If server.js doesn't work:
1. Try `app.js` as startup file
2. Check Node.js version (should be 18+)
3. Verify all files uploaded correctly
4. Check hosting panel error logs

### If still having issues:
1. Contact your hosting provider
2. Ask them to support ES modules or use dynamic import()
3. Request Node.js version 20+ if available

### Verify Fix:
```bash
# These URLs should work:
https://app.zuasoko.com
https://app.zuasoko.com/login
https://app.zuasoko.com/api/status
https://app.zuasoko.com/health
```

## 📞 Quick Fix Commands

If you have SSH access to your server:

```bash
# Navigate to application directory
cd /home/caeybwbb/app.zuasoko.com

# Test CommonJS entry point
node server.js

# Test ES module directly (might fail on older setups)
node index.js

# Check Node.js version
node --version

# Install dependencies if needed
npm install
```

## ✅ Success Indicators

When the fix works, you should see:
1. No ERR_REQUIRE_ESM errors
2. Application starts successfully
3. https://app.zuasoko.com loads properly
4. Admin dashboard accessible
5. No JavaScript errors in browser console

## 🎯 Next Steps After Fix

1. ✅ Verify https://app.zuasoko.com loads
2. ✅ Test admin login (+254722241745 / password123)
3. ✅ Check all dashboard features work
4. ✅ Confirm no console errors
5. ✅ Test mobile responsiveness

Your application should now work correctly on app.zuasoko.com! 🎉
