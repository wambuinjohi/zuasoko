# Production Deployment Instructions

This guide explains how to deploy the Zuasoko application to your shared Node.js server.

## 🚀 Quick Deployment Steps

### 1. Upload Files
Upload all project files to your shared server's web directory.

### 2. Install Dependencies
```bash
npm install
```

### 3. Build Frontend
```bash
npm run build
```

### 4. Setup Database (Optional)
If you have a PostgreSQL database, run the cleanup script:
```sql
-- Run the contents of cleanup-for-production.sql
-- This removes all demo users and keeps only the admin
```

### 5. Start Application
```bash
npm start
```

## ⚙️ Configuration

### Environment Variables
The application uses these environment variables (all optional with fallbacks):

```bash
# Required
PORT=5000                    # Your shared server port (from hosting panel)

# Optional
NODE_ENV=production
APP_DOMAIN=app.zuasoko.com
APP_URL=https://app.zuasoko.com
```

### Shared Server Setup
Based on your hosting panel:
- **Startup File**: `index.js`
- **Port**: `5000` (or as configured)
- **Node Version**: 18+

## 🔐 Admin Access

### Login Credentials
- **Phone**: +254722241745
- **Password**: password123

### Access URL
Once deployed, access your application at:
- https://app.zuasoko.com (your domain)
- https://yourdomain.com:5000 (if port required)

## 📁 File Structure

### Production Files Needed:
```
project/
├── index.js                 # Main server file (startup)
├── package.json             # Dependencies
├── dist/                    # Built frontend (created by npm run build)
├── logs/                    # Log files (created automatically)
├── src/                     # Source code
├── public/                  # Static assets
└── cleanup-for-production.sql # Database cleanup script
```

### Files Removed for Production:
- All .env.* files except .env.production
- All demo data from components
- Test components and development utilities
- Demo user credentials (except admin)

## 🔄 Application Flow

1. **Express Server**: Runs on configured port (default 5000)
2. **Frontend**: Served from `/dist` folder (built React app)
3. **API Routes**: All `/api/*` requests handled by Express
4. **Static Files**: Served directly by Express
5. **Logging**: All requests logged to `/logs` directory

## 📊 Features Available

### Admin Dashboard
- User management (empty in production until real users register)
- Analytics (empty until real data)
- Marketplace management
- System monitoring

### Authentication
- Single admin user: +254722241745
- Fallback authentication if API fails
- Secure token-based sessions
- Comprehensive logging

### Marketplace
- Product listings (empty until farmers add products)
- Order management
- Customer interactions

## 🔧 Troubleshooting

### Application Won't Start
1. Check Node.js version: `node --version` (should be 18+)
2. Install dependencies: `npm install`
3. Check port availability
4. Review logs in `/logs` directory

### Cannot Access Admin Dashboard
1. Use correct credentials: +254722241745 / password123
2. Check URL: `https://yourdomain.com/login`
3. Clear browser cache
4. Check server logs

### API Errors
1. Application includes comprehensive fallback authentication
2. All errors logged to `/logs` directory
3. Frontend handles API failures gracefully
4. Admin user works even if database is unavailable

## 📈 Monitoring

### Log Files
- `logs/zuasoko-YYYY-MM-DD.log` - All application logs
- `logs/zuasoko-errors-YYYY-MM-DD.log` - Error logs only
- `logs/zuasoko-client-YYYY-MM-DD.log` - Frontend logs

### Health Check
Visit: `https://yourdomain.com/health`

### API Status
Visit: `https://yourdomain.com/api/status`

## 🛡️ Security

### Admin Access Only
- All demo users removed
- Only admin user (+254722241745) can access system
- Password: password123 (change after first login if database available)

### Secure Logging
- Passwords and tokens never logged
- Comprehensive error tracking
- IP addresses and user agents logged for security

### Production Hardening
- No development tools or test data
- Error messages sanitized for production
- Fallback authentication for high availability

## 🔄 Next Steps

1. **Deploy to Shared Server**: Upload files and run `npm install && npm run build && npm start`
2. **Test Admin Access**: Login with +254722241745 / password123
3. **Monitor Logs**: Check `/logs` directory for any issues
4. **Add Real Users**: Users can register through the application
5. **Database Integration**: Connect to PostgreSQL for persistent data (optional)

## 📞 Support

The application is configured for maximum compatibility with shared hosting:
- No database required (works with memory/fallback data)
- Single admin user for immediate access
- Comprehensive logging for troubleshooting
- Graceful degradation if any services fail

Your application is now ready for production deployment! 🎉
