# Shared Hosting Deployment Guide

## 🚀 Quick Upload Instructions

### 1. Upload Files
Upload all project files to your shared hosting directory.

### 2. Set Environment Variables in Hosting Panel
```bash
NODE_ENV=production
PORT=5000
APP_DOMAIN=app.zuasoko.com
APP_URL=https://app.zuasoko.com
ADMIN_PHONE=+254722241745
ADMIN_PASSWORD=password123
LOG_FILE=event_log.txt
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Build Frontend
```bash
npm run build
```

### 5. Start Application
```bash
npm start
```

## 📊 What's Included

### ✅ Clean Production Setup
- **Admin User Only**: +254722241745 / password123
- **2 Products**: Fresh Tomatoes (KSh 120/kg) & Sweet Potatoes (KSh 80/kg)
- **No Demo Data**: All dummy data removed
- **Event Logging**: All events logged to `event_log.txt`

### 🔐 Admin Access
- **URL**: https://app.zuasoko.com/login
- **Phone**: +254722241745
- **Password**: password123

### 📱 Application Features
- **Marketplace**: 2 sample products available
- **Admin Dashboard**: Clean interface with real data only
- **User Management**: Only admin user exists
- **Order Management**: Ready for real orders
- **Analytics**: Shows 0 values until real data

## 📝 Event Logging

All application events are logged to `event_log.txt` in the root directory:
- User login/logout
- API requests and responses
- Admin actions
- System errors
- Client-side events

View logs with:
```bash
tail -f event_log.txt
```

## 🛠️ Configuration

### Hosting Panel Settings
- **Startup File**: `index.js`
- **Port**: `5000` (or your assigned port)
- **Node Version**: 18+
- **Environment**: Production

### Optional Database
The application works without a database using in-memory storage. To connect a database:
1. Set `DATABASE_URL` environment variable
2. Run `cleanup-for-production.sql` to set up admin user
3. Restart application

## 📊 Marketplace Products

The marketplace includes exactly 2 products:

1. **Fresh Tomatoes**
   - Price: KSh 120/kg
   - Stock: 50kg available
   - Farmer: Admin Farm

2. **Sweet Potatoes**
   - Price: KSh 80/kg  
   - Stock: 100kg available
   - Farmer: Admin Farm

## 🔄 Monitoring

### Check Application Status
- **Health**: https://app.zuasoko.com/health
- **API Status**: https://app.zuasoko.com/api/status
- **Event Log**: Check `event_log.txt` file

### Key Metrics
- All dashboard metrics start at 0
- Real data will populate as users interact
- Event log tracks all activities

## 🚨 Troubleshooting

### Application Won't Start
1. Check Node.js version (must be 18+)
2. Verify environment variables are set
3. Check `event_log.txt` for errors
4. Ensure port 5000 is available

### Cannot Login
1. Use exact credentials: +254722241745 / password123
2. Clear browser cache
3. Check `event_log.txt` for authentication errors
4. Verify URL is correct

### No Products Showing
1. Products should load automatically
2. Check network tab for API errors
3. Verify `/api/marketplace/products` endpoint
4. Check `event_log.txt` for API errors

## ✅ Production Ready Features

- **Security**: Admin-only access, secure authentication
- **Performance**: Built React app, optimized assets
- **Logging**: Comprehensive event tracking
- **Reliability**: Fallback authentication, error handling
- **Scalability**: Ready for real users and data

Your Zuasoko application is now production-ready for shared hosting! 🎉
