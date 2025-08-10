# Zuasoko Deployment Package for app.zuasoko.com

## 🚀 Quick Deployment Steps

### 1. Upload Files to Server
Upload these essential files to your app.zuasoko.com server:

**Core Server Files:**
- `index.production.js` (main production server)
- `package.json` (dependencies)
- `package-lock.json` (locked dependencies)

**Built Application:**
- `dist/` (entire directory - contains the built React app)

**Configuration:**
- `.env.production` (production environment variables)

**Optional Diagnostics:**
- `index.js` (fallback server with more logging)
- `server.js` (CommonJS fallback)
- `public/test-api.html` (API testing tool)

### 2. Install Dependencies
```bash
npm install --production
```

### 3. Start the Server
```bash
# Production server (recommended)
node index.production.js

# Alternative with more logging
node index.js

# CommonJS fallback if needed
node server.js
```

### 4. Verify Deployment
- Visit `https://app.zuasoko.com` - should load the Zuasoko homepage
- Visit `https://app.zuasoko.com/health` - should return health status
- Visit `https://app.zuasoko.com/api/status` - should return API status

## 🔧 Configuration Details

### Environment Variables (.env.production)
```bash
NODE_ENV=production
APP_DOMAIN=app.zuasoko.com
APP_URL=https://app.zuasoko.com
PORT=5000

# Optional: Database and external service configs
DB_HOST=your-database-host
DB_USER=your-db-user
DB_PASS=your-db-password
```

### Required Ports
- **Port 5000**: Main application server (or configure with PORT environment variable)

### File Structure on Server
```
/app (or your web root)
├── index.production.js          # Main production server
├── package.json                 # Dependencies
├── package-lock.json           # Locked dependencies
├── .env.production             # Environment config
├── dist/                       # Built React application
│   ├── index.html             
│   ├── assets/                
│   └── ...
├── logs/                       # Auto-created log directory
└── event_log.txt              # Development logs (if using index.js)
```

## 🔍 API Endpoints Available

### Core System
- `GET /health` - Server health check
- `GET /api/status` - API status with metrics
- `POST /api/logs` - Client logging endpoint

### Authentication
- `POST /api/auth/login` - User login (mock implementation)
- `POST /api/auth/register` - User registration (mock)

### Marketplace
- `GET /api/marketplace/products` - Product listings (mock data)

### Frontend Routes (SPA)
- `/` - Homepage
- `/marketplace` - Product marketplace
- `/auth/login` - Login page
- `/admin/dashboard` - Admin dashboard
- `/farmer/dashboard` - Farmer dashboard
- `/customer/marketplace` - Customer marketplace

## 📊 Monitoring & Logs

### Production Logging
- **Daily log files**: `logs/zuasoko-YYYY-MM-DD.log`
- **Client logs**: `logs/client-YYYY-MM-DD.log`
- **Log rotation**: Automatic daily rotation
- **Log levels**: ERROR, WARN, INFO, DEBUG

### Health Monitoring
```bash
# Check server health
curl https://app.zuasoko.com/health

# Check API status
curl https://app.zuasoko.com/api/status

# View recent logs
tail -f logs/zuasoko-$(date +%Y-%m-%d).log
```

## 🔒 Security Features

### Production Security Headers
- Strict Transport Security (HSTS)
- Content Security Policy (CSP)
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection

### CORS Configuration
- Allowed origins: `app.zuasoko.com`, `zuasoko.com`, `www.zuasoko.com`
- Credentials support enabled
- Secure headers enforcement

## 🐛 Troubleshooting

### Common Issues

**1. Port Already in Use**
```bash
# Find process using port 5000
lsof -i :5000
# Kill the process and restart
kill -9 [PID]
node index.production.js
```

**2. Permission Issues**
```bash
# Ensure proper file permissions
chmod +x index.production.js
chmod -R 755 dist/
```

**3. Missing Dependencies**
```bash
# Reinstall dependencies
rm -rf node_modules
npm install --production
```

**4. Frontend Not Loading**
- Verify `dist/` directory exists and contains `index.html`
- Check server logs: `tail -f logs/zuasoko-$(date +%Y-%m-%d).log`
- Rebuild if needed: `npm run build`

### Debug Tools
- Visit `/public/test-api.html` for API endpoint testing
- Check server logs for detailed request/response information
- Use browser developer tools to check network requests

## 📞 Support Information

### System Requirements
- Node.js 18+ 
- 2GB RAM minimum
- 10GB disk space
- Linux/Ubuntu server recommended

### Performance Optimization
- Built-in gzip compression
- Static file caching (1 year for assets, no cache for HTML)
- Request/response logging with performance metrics
- Memory usage monitoring

### Scaling Considerations
- Stateless server design - can run multiple instances
- All logs are file-based (consider log aggregation for multiple instances)
- Database connections not yet implemented (ready for PostgreSQL/MySQL integration)
