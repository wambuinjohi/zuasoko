# 🔧 Live Server Debugging Guide

## 🚨 **CURRENT ISSUE**

API endpoints returning 404 on app.zuasoko.com despite uploading files and restarting server.

---

## 📋 **STEP-BY-STEP DEBUGGING**

### **STEP 1: Test with Simple Server**

1. **Upload `test-server.js`** to your server
2. **Change startup file** to `test-server.js` in hosting panel
3. **Restart** the application
4. **Test** at `https://app.zuasoko.com/test`

**Expected Result**: Should show "Test Server" page with working API test

---

### **STEP 2: If Test Server Works**

The issue is with the main `index.js` file. Try:

1. **Change startup file** to `production.js`
2. **Restart** application
3. **Check logs** in hosting panel for error messages

---

### **STEP 3: If Still Having Issues**

Try the simplest approach:

1. **Change startup file** to `index.js` directly
2. **Restart** application
3. **Test** at `https://app.zuasoko.com/api/status`

---

## 🔍 **COMMON ISSUES & SOLUTIONS**

### **Issue 1: File Upload Problems**
- **Check**: Files are in correct directory (`/home/caeybwbb/app.zuasoko.com/`)
- **Verify**: `index.js` file exists and is not empty
- **Solution**: Re-upload files, ensure no corruption

### **Issue 2: Environment Variables**
Current settings look correct:
```
NODE_ENV=production ✅
PORT=5000 ✅
```

**Remove these** (not needed for server-side):
```
VITE_API_URL=https://app.zuasoko.com/api ❌ Remove
VITE_FRONTEND_URL=https://app.zuasoko.com ❌ Remove
```

### **Issue 3: Module Loading Issues**
- **Symptom**: Server starts but API routes don't work
- **Cause**: ES modules not loading properly
- **Solution**: Use `test-server.js` (CommonJS) first

### **Issue 4: Build Missing**
- **Check**: `dist/` folder exists with built React app
- **Solution**: Run `npm run build` and upload `dist/` folder

---

## 🎯 **QUICK FIXES TO TRY**

### **Fix 1: Use Test Server**
```
Startup File: test-server.js
```
This will confirm if basic Node.js functionality works.

### **Fix 2: Simplify Environment**
Remove VITE_ variables:
- Remove `VITE_API_URL`
- Remove `VITE_FRONTEND_URL`
- Keep only `NODE_ENV=production` and `PORT=5000`

### **Fix 3: Direct Index.js**
```
Startup File: index.js
```
Try loading the main file directly.

---

## 📊 **DIAGNOSTIC CHECKLIST**

### ✅ **Hosting Panel Verification**
- [ ] Files uploaded to `/home/caeybwbb/app.zuasoko.com/`
- [ ] `index.js` file exists and is not empty
- [ ] Startup file is set correctly
- [ ] Application restarted after changes
- [ ] Node.js version is 18+

### ✅ **File Verification**
- [ ] `index.js` - Main server file
- [ ] `test-server.js` - Test server file  
- [ ] `production.js` - Production entry point
- [ ] `dist/` folder - Built React app
- [ ] `package.json` - Dependencies

### ✅ **Network Testing**
- [ ] `https://app.zuasoko.com/test` - Test page
- [ ] `https://app.zuasoko.com/api/status` - API status
- [ ] Browser console clear of errors

---

## 🚀 **RECOMMENDED APPROACH**

### **Phase 1: Confirm Server Works**
1. Set startup file to `test-server.js`
2. Restart and test `/test` page
3. If working, move to Phase 2

### **Phase 2: Load Main Application**
1. Set startup file to `production.js`
2. Check hosting panel logs for errors
3. Test main API endpoints

### **Phase 3: Full Deployment**
1. Set startup file to `index.js`
2. Test all functionality
3. Verify React app loads

---

## 📞 **IMMEDIATE ACTIONS**

1. **Upload** `test-server.js` to your server
2. **Change** startup file to `test-server.js`
3. **Restart** application
4. **Visit** `https://app.zuasoko.com/test`

This will confirm if the basic server functionality works and help isolate the issue! 🎯
