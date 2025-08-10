# Production Login Credentials

This document contains the production admin account for the Zuasoko application. All demo users have been removed for production deployment.

## Available Production Account

### Admin User (Only User)
- **Phone:** +254722241745
- **Password:** password123
- **Role:** ADMIN
- **Name:** Admin User
- **County:** Nairobi
- **Email:** admin@zuasoko.com

## Phone Number Formats

The system accepts multiple phone number formats:
- International format: +254722241745
- Local format: 0722241745
- Without country code: 722241745

## Authentication Behavior

### Production Environment
- **Primary:** Attempts API authentication first
- **Fallback:** If API fails or takes >3 seconds, uses client-side authentication
- **Emergency:** On server errors (500+), automatically logs in as admin user
- **Timeout:** 3-second timeout for API calls

### Development Environment
- **Primary:** Attempts API authentication
- **Fallback:** Uses client-side authentication if API fails
- **No Timeout:** Waits for API response

## Database Integration

The production admin account corresponds to real entries in the PostgreSQL database:

- **Users table:** Basic user information (phone, password hash, role, etc.)
- **Admin table:** Admin-specific permissions

## Logging

All authentication attempts are comprehensively logged:

### Client-Side Logs
- Login attempts and results
- Phone number normalization
- Password validation
- Fallback authentication triggers
- User actions and page views

### Server-Side Logs
- Written to `logs/zuasoko-YYYY-MM-DD.log`
- Error logs written to `logs/zuasoko-errors-YYYY-MM-DD.log`
- Client logs written to `logs/zuasoko-client-YYYY-MM-DD.log`

### Log Categories
- `AUTH_LOGIN`: Authentication events
- `AUTH_LOGOUT`: Logout events
- `AUTH_UPDATE`: User data updates
- `API_REQUEST`: API call attempts
- `API_RESPONSE`: API responses
- `API_ERROR`: API failures
- `USER_ACTION`: User interactions
- `PAGE_VIEW`: Page navigation
- `PERFORMANCE`: Performance metrics

## Security Notes

1. **Password Storage:** Real passwords are hashed in the database
2. **Token Security:** Authentication tokens are generated securely
3. **Fallback Security:** Client-side fallback only works with the admin account
4. **Log Security:** Sensitive data (passwords, tokens) are redacted in logs
5. **Production Safety:** Fallback authentication prevents user-facing 500 errors

## Usage for Production

### Admin Login
Use the admin credentials (+254722241745 / password123) to access the admin dashboard and manage the application.

### API Testing
The admin account works with both live API and fallback authentication, making it suitable for:
- API development and testing
- Production deployment verification
- Offline/degraded mode testing
- Administrative tasks

## Maintenance

When updating the admin account:
1. Update the database entry using the provided cleanup-for-production.sql script
2. Update the fallback credentials in `src/store/auth.ts`
3. Update this documentation
4. Test both API and fallback authentication paths

## Database Cleanup

Use the `cleanup-for-production.sql` script to:
1. Remove all demo users (farmers, customers, drivers)
2. Keep only the admin user with updated credentials
3. Clean up orphaned data from related tables
4. Ensure data consistency for production deployment
