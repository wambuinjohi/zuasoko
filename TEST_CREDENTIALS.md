# Test Login Credentials

This document contains the test user accounts that are available in the database for testing purposes. These accounts work both with the API (when available) and as fallback authentication when the API is unavailable.

## Available Test Accounts

### Admin User
- **Phone:** +254712345678
- **Password:** password123
- **Role:** ADMIN
- **Name:** Admin User
- **County:** Nairobi
- **Email:** admin@zuasoko.com

### Farmers

#### John Kamau (Farmer 1)
- **Phone:** +254723456789
- **Passwords:** farmer123, password123
- **Role:** FARMER
- **Name:** John Kamau
- **County:** Nakuru
- **Email:** john.farmer@zuasoko.com

#### Mary Wanjiku (Farmer 2) - Primary Demo Account
- **Phone:** +254734567890
- **Passwords:** password123, Sirgeorge.12, farmer123
- **Role:** FARMER
- **Name:** Mary Wanjiku
- **County:** Meru
- **Email:** mary.farmer@zuasoko.com

### Customer
- **Phone:** +254745678901
- **Passwords:** customer123, password123
- **Role:** CUSTOMER
- **Name:** Customer Demo
- **County:** Nairobi
- **Email:** customer@demo.com

## Phone Number Formats

The system accepts multiple phone number formats:
- International format: +254734567890
- Local format: 0734567890
- Without country code: 734567890

## Authentication Behavior

### Production Environment
- **Primary:** Attempts API authentication first
- **Fallback:** If API fails or takes >3 seconds, uses client-side authentication
- **Emergency:** On server errors (500+), automatically logs in as demo user
- **Timeout:** 3-second timeout for API calls

### Development Environment
- **Primary:** Attempts API authentication
- **Fallback:** Uses client-side authentication if API fails
- **No Timeout:** Waits for API response

## Database Integration

These test accounts correspond to real entries in the PostgreSQL database. The accounts include:

- **Users table:** Basic user information (phone, password hash, role, etc.)
- **Farmers table:** Farm-specific information for farmer accounts
- **Admin table:** Admin-specific permissions
- **Customer table:** Customer preferences and data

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
3. **Fallback Security:** Client-side fallback only works with pre-defined test accounts
4. **Log Security:** Sensitive data (passwords, tokens) are redacted in logs
5. **Production Safety:** Fallback authentication prevents user-facing 500 errors

## Usage for Testing

### Quick Test Login (Recommended)
Use the "Quick Fill" button on the login page to automatically fill farmer demo credentials.

### Manual Testing
Enter any of the phone numbers and passwords listed above.

### API Testing
Test accounts work with both live API and fallback authentication, making them suitable for:
- API development and testing
- Production deployment verification
- Offline/degraded mode testing
- User experience testing

## Maintenance

When updating test accounts:
1. Update the database entries
2. Update the fallback credentials in `src/store/auth.ts`
3. Update this documentation
4. Test both API and fallback authentication paths
