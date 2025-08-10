# 🚀 Zuasoko Production Deployment Checklist

## Pre-Deployment Verification

### ✅ Environment Setup
- [ ] Node.js version 18+ installed on server
- [ ] Production environment variables configured
- [ ] SSL certificate setup for HTTPS
- [ ] Domain `app.zuasoko.com` properly configured
- [ ] Server port accessibility (typically 5000)

### ✅ Build Verification
- [ ] Frontend build completed successfully (`npm run build`)
- [ ] `dist/` directory contains all built assets
- [ ] `index.js` server file is present and executable
- [ ] All dependencies installed (`npm ci --only=production`)

### ✅ Application Configuration
- [ ] Admin credentials verified: +254722241745 / password123
- [ ] API endpoints responding correctly
- [ ] Database connection configured (if using database)
- [ ] File upload directories created and writable
- [ ] Logging directory created and writable

## Deployment Steps

### 1. Server Preparation
```bash
# Set production environment
export NODE_ENV=production
export PORT=5000
export APP_DOMAIN=app.zuasoko.com
export APP_URL=https://app.zuasoko.com

# Create required directories
mkdir -p logs uploads dist
```

### 2. File Upload
Upload these essential files to your server:
```
zuasoko/
├── index.js                 # Main server file (startup)
├── package.json             # Dependencies
├── package-lock.json        # Dependency lock file
├── dist/                    # Built frontend (from npm run build)
│   ├── index.html
│   ├── assets/
│   └── ...
├── public/                  # Static assets
├── src/                     # Source code (optional for production)
├── .env.production.zuasoko  # Production environment config
└── logs/                    # Log directory (will be created)
```

### 3. Hosting Panel Configuration
Set these in your hosting control panel:

**Application Settings:**
- **Startup File**: `index.js`
- **Node.js Version**: 18 or higher
- **Port**: 5000 (or as assigned by hosting provider)
- **Environment**: Production

**Environment Variables:**
```
NODE_ENV=production
PORT=5000
APP_DOMAIN=app.zuasoko.com
APP_URL=https://app.zuasoko.com
```

### 4. Domain Configuration
- [ ] DNS A record points to server IP
- [ ] SSL certificate installed and active
- [ ] HTTPS redirect configured
- [ ] Domain accessible via https://app.zuasoko.com

## Post-Deployment Verification

### ✅ Application Health
- [ ] Application starts without errors
- [ ] Main page loads: https://app.zuasoko.com
- [ ] Admin login works: https://app.zuasoko.com/login
- [ ] API status responds: https://app.zuasoko.com/api/status
- [ ] Health check responds: https://app.zuasoko.com/health

### ✅ Functionality Tests
- [ ] Admin dashboard accessible and functional
- [ ] User management features work
- [ ] Marketplace displays correctly (empty until products added)
- [ ] Order system functional (test with sample data)
- [ ] Cart and checkout process works
- [ ] Mobile responsiveness verified

### ✅ Security Verification
- [ ] HTTPS enforced (no HTTP access)
- [ ] Admin credentials work correctly
- [ ] Unauthorized access properly blocked
- [ ] Error messages don't expose sensitive information
- [ ] Logs contain no sensitive data (passwords, tokens)

### ✅ Performance Checks
- [ ] Page load times acceptable (&lt; 3 seconds)
- [ ] API responses fast (&lt; 1 second)
- [ ] Images and assets load properly
- [ ] Mobile performance acceptable
- [ ] No console errors in browser

## Monitoring Setup

### Log Files Location
```
logs/
├── zuasoko-YYYY-MM-DD.log        # General application logs
├── zuasoko-errors-YYYY-MM-DD.log # Error logs only
└── zuasoko-client-YYYY-MM-DD.log # Frontend logs
```

### Regular Monitoring URLs
- **Application Status**: https://app.zuasoko.com/api/status
- **Health Check**: https://app.zuasoko.com/health
- **Admin Dashboard**: https://app.zuasoko.com/admin/dashboard

### Key Metrics to Monitor
- [ ] Server uptime and response time
- [ ] Memory and CPU usage
- [ ] Disk space (especially logs directory)
- [ ] HTTP error rates
- [ ] User registration and login rates

## Troubleshooting Guide

### Application Won't Start
1. **Check Node.js version**: `node --version` (should be 18+)
2. **Verify dependencies**: `npm list` (should show all packages)
3. **Check port availability**: Ensure port 5000 is not in use
4. **Review startup logs**: Check hosting panel logs or `/logs` directory
5. **Verify file permissions**: Ensure index.js is executable

### Cannot Access Website
1. **DNS propagation**: Check if domain points to correct IP
2. **SSL certificate**: Verify HTTPS certificate is valid
3. **Firewall**: Ensure port 5000 is open (or assigned port)
4. **Server status**: Check if Node.js process is running
5. **Hosting panel**: Verify application is started

### Admin Login Issues
1. **Credentials**: Use +254722241745 / password123
2. **Clear browser cache**: Force refresh login page
3. **Check logs**: Look for authentication errors in logs
4. **API connectivity**: Test https://app.zuasoko.com/api/status
5. **JavaScript errors**: Check browser console for errors

### Performance Issues
1. **Server resources**: Check CPU/memory usage
2. **Database connection**: Verify if database is connected and responsive
3. **Log file size**: Ensure log files aren't too large
4. **Static assets**: Verify all CSS/JS files are loading
5. **Network**: Test from different locations/networks

## Maintenance Tasks

### Daily
- [ ] Check application logs for errors
- [ ] Verify website accessibility
- [ ] Monitor server resource usage

### Weekly
- [ ] Review log file sizes and rotate if needed
- [ ] Check for any security alerts
- [ ] Verify backup systems (if configured)
- [ ] Test admin dashboard functionality

### Monthly
- [ ] Update dependencies if needed
- [ ] Review security configurations
- [ ] Analyze user activity patterns
- [ ] Plan for scaling if growth observed

## Emergency Contacts

### Technical Support
- **Hosting Provider**: [Your hosting provider support]
- **Domain Registrar**: [Your domain registrar support]
- **SSL Provider**: [Your SSL certificate provider]

### Application Support
- **Admin Phone**: +254722241745
- **Admin Email**: admin@zuasoko.com
- **Application Logs**: `/logs` directory on server

## Success Criteria

### ✅ Deployment Successful When:
- [ ] https://app.zuasoko.com loads without errors
- [ ] Admin can login with +254722241745 / password123
- [ ] All dashboard features are accessible
- [ ] API endpoints respond correctly
- [ ] Mobile version works properly
- [ ] HTTPS is enforced
- [ ] No critical errors in logs
- [ ] Performance is acceptable (&lt; 3s page loads)

---

## Quick Commands Reference

```bash
# Check application status
curl https://app.zuasoko.com/api/status

# View recent logs
tail -f logs/zuasoko-$(date +%Y-%m-%d).log

# Restart application (if needed)
npm start

# Check Node.js process
ps aux | grep node

# Test HTTPS certificate
curl -I https://app.zuasoko.com

# Monitor server resources
top
df -h
```

---

**🎉 Once all items are checked, your Zuasoko application is ready for production use at https://app.zuasoko.com!**
