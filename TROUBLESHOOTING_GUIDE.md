# 🔧 Zuasoko Troubleshooting Guide

## 🚨 **Current Issue: App Opens Blank with React Error**

**Error**: `Cannot read properties of undefined (reading 'useState')`
**Symptom**: App opens blank regardless of entry point (index.js, server.js, app.js)

---

## 🔍 **IMMEDIATE DIAGNOSIS STEPS**

### Step 1: Use Diagnostic Entry Point
In your hosting panel, change the startup file to:
```
start.js
```

This will provide comprehensive logging to help identify the exact issue.

### Step 2: Check Debug Page
Visit: `https://app.zuasoko.com/debug`

This page will test:
- Static file serving
- React bundle loading
- API endpoints
- Console errors

### Step 3: Check Build Status
Ensure the frontend is built:
```bash
npm run build
```

---

## 🎯 **MOST LIKELY CAUSES & FIXES**

### 1. **Missing Build Files (90% probability)**

**Problem**: The `dist/` directory is missing or incomplete
**Symptoms**: 
- Blank page
- React errors
- 404 for static assets

**Fix**:
```bash
# Build the frontend
npm run build

# Verify dist directory exists
ls -la dist/
```

**Expected files in dist/**:
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   ├── react-[hash].js
│   └── vendor-[hash].js
```

### 2. **Static File Serving Issue (5% probability)**

**Problem**: Express isn't serving static files correctly
**Symptoms**:
- Server starts but static files 404
- React bundles not loading

**Fix**: Server now includes enhanced static file serving with logging

### 3. **React Bundle Corruption (3% probability)**

**Problem**: React bundle is corrupted or incomplete
**Symptoms**:
- `useState` is undefined
- React hooks errors

**Fix**:
```bash
# Clean and rebuild
rm -rf dist/ node_modules/
npm install
npm run build
```

### 4. **Entry Point Issues (2% probability)**

**Problem**: Server not starting correctly
**Symptoms**:
- Server crashes
- Module import errors

**Fix**: Use the new diagnostic entry points

---

## 🛠️ **STEP-BY-STEP RESOLUTION**

### Phase 1: Diagnosis
1. **Change startup file to**: `start.js`
2. **Restart your application**
3. **Check logs**: Look for detailed diagnostic information
4. **Visit debug page**: `https://app.zuasoko.com/debug`

### Phase 2: Build Verification
1. **Check if dist exists**: `ls -la dist/`
2. **If missing, build**: `npm run build`
3. **Verify build contents**: Check for index.html and assets/

### Phase 3: Server Configuration
1. **Ensure environment variables** are set:
   ```
   NODE_ENV=production
   PORT=5000
   APP_DOMAIN=app.zuasoko.com
   APP_URL=https://app.zuasoko.com
   ```

### Phase 4: Testing
1. **Visit main app**: `https://app.zuasoko.com`
2. **Check browser console**: Look for specific errors
3. **Test API**: `https://app.zuasoko.com/api/status`

---

## 📋 **HOSTING PANEL CONFIGURATION**

### Recommended Settings:
```
Application root: /home/[username]/app.zuasoko.com
Startup file: start.js
Node.js version: 18.20.3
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

---

## 🔍 **DIAGNOSTIC TOOLS PROVIDED**

### 1. **start.js** - Comprehensive diagnostic entry point
- System information logging
- File existence checks
- Detailed error reporting
- Startup sequence monitoring

### 2. **debug.html** - Browser-based diagnostics
- React loading test
- Static file accessibility
- API endpoint testing
- Console error capture

### 3. **Enhanced logging** in index.js
- Static file serving logs
- Request/response logging
- Error tracking
- Performance monitoring

---

## 📞 **QUICK COMMANDS FOR DIAGNOSIS**

### Check if server is running:
```bash
curl https://app.zuasoko.com/debug
```

### Check API status:
```bash
curl https://app.zuasoko.com/api/status
```

### Check if build exists (if you have SSH):
```bash
ls -la /home/[username]/app.zuasoko.com/dist/
```

---

## 🎯 **EXPECTED RESULTS AFTER FIX**

### Working Application Should Show:
1. **Main page loads**: `https://app.zuasoko.com`
2. **React renders correctly**: No blank page
3. **Admin login works**: `https://app.zuasoko.com/login`
4. **API responds**: `https://app.zuasoko.com/api/status`
5. **No console errors**: Check browser developer tools

### Diagnostic Page Should Show:
- ✅ Server Status: OK
- ✅ React Loading Test: OK
- ✅ Static File Tests: All OK
- ✅ API Tests: All OK

---

## 🚨 **IF PROBLEM PERSISTS**

### Gather This Information:
1. **Startup logs** from hosting panel
2. **Browser console errors**
3. **Network tab** in browser dev tools
4. **Results from debug page**
5. **Output from start.js** diagnostic

### Contact Information:
Include all diagnostic information when seeking support.

---

## 📈 **PREVENTION FOR FUTURE**

### Pre-deployment Checklist:
- [ ] Run `npm run build` successfully
- [ ] Verify `dist/` directory contains all files
- [ ] Test locally with `npm start`
- [ ] Check all environment variables are set
- [ ] Use `start.js` for initial deployment testing

### Monitoring:
- Check `/debug` page periodically
- Monitor startup logs
- Verify API endpoints regularly

---

**🎯 Next Action: Change startup file to `start.js` and check the logs!**
