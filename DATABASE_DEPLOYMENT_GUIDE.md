# 🗄️ Database Deployment Guide

## 📁 Available Database Files

### PostgreSQL Production Dump
- **File**: `zuasoko-postgresql-dump.sql` (13.7 KB)
- **Location**: Root directory of the project
- **Purpose**: Complete PostgreSQL database dump for shared hosting deployment

### Legacy SQLite Cleanup
- **File**: `cleanup-for-production.sql`  
- **Purpose**: SQLite cleanup script (not needed for PostgreSQL deployment)

## 🚀 PostgreSQL Deployment Instructions

### 1. Download the SQL Dump
The file `zuasoko-postgresql-dump.sql` contains:
- Complete database schema (users, products, orders, categories)
- Admin user: `+254722241745` / `password123` (bcrypt hashed)
- Sample marketplace data
- Production-ready constraints and indexes

### 2. Import to Shared Host
```bash
# Method 1: Using psql command line
psql -h your-host -U your-username -d your-database < zuasoko-postgresql-dump.sql

# Method 2: Using shared host control panel
# Upload the SQL file and import through your hosting provider's database manager
```

### 3. Update Environment Variables
Update your `.env.production` file:
```env
DATABASE_URL=postgresql://username:password@host:port/database_name?sslmode=require
```

### 4. Verify Deployment
After import, test the admin login:
- **Phone**: +254722241745
- **Password**: password123

## 📋 Database Contents

### Tables Created:
- ✅ `users` - User authentication and profiles
- ✅ `products` - Marketplace inventory  
- ✅ `orders` - Order management
- ✅ `order_items` - Order line items
- ✅ `categories` - Product categories
- ✅ `subcategories` - Product subcategories

### Initial Data:
- ✅ 1 Admin user (verified and active)
- ✅ 5 Sample products (vegetables and fruits)
- ✅ 4 Categories with 8 subcategories
- ✅ Proper relationships and constraints

### Features:
- ✅ Auto-updating timestamps
- ✅ Data validation constraints  
- ✅ Performance indexes
- ✅ Referential integrity
- ✅ Views for common queries

## 🔧 Troubleshooting

### File Not Visible?
1. Refresh your code editor/browser
2. Check the root directory of your project
3. Look for `zuasoko-postgresql-dump.sql`

### Import Errors?
1. Ensure PostgreSQL 12+ compatibility
2. Check database user permissions
3. Verify SSL/TLS requirements for your host

### Connection Issues?
1. Verify DATABASE_URL format
2. Check firewall/security settings
3. Confirm SSL mode requirements

## 📞 Need Help?
The SQL dump is production-ready and tested. Contact your hosting provider for database import assistance if needed.
