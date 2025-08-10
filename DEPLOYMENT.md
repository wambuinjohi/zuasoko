# Deployment Guide for app.zuasoko.com

## Server Configuration

Based on your Node.js hosting interface, configure as follows:

### Node.js Application Settings

| Setting | Value |
|---------|-------|
| **Node.js version** | 18.20.2+ |
| **Application mode** | Production |
| **Application root** | app.zuasoko.com |
| **Application URL** | app.zuasoko.com |
| **Application startup file** | `index.js` |

### Environment Variables

Add these environment variables in your hosting panel:

| Name | Value |
|------|-------|
| `PORT` | 5000 |
| `NODE_ENV` | production |
| `DATABASE_URL` | (your PostgreSQL connection string) |
| `JWT_SECRET` | (your JWT secret) |
| `VITE_API_URL` | https://app.zuasoko.com/api |
| `VITE_APP_NAME` | Zuasoko |
| `VITE_FRONTEND_URL` | https://app.zuasoko.com |
| `APP_URL` | https://app.zuasoko.com |
| `APP_DOMAIN` | app.zuasoko.com |

## Deployment Steps

1. **Upload Files**: Upload the entire project to your server
2. **Install Dependencies**: 
   ```bash
   npm install
   ```
3. **Build Application**:
   ```bash
   npm run build
   ```
4. **Configure Startup**: Set startup file to `index.js`
5. **Start Application**: The hosting panel will run `node index.js`

## File Structure for Deployment

```
├── src/                 # React source code
├── dist/                # Built application (auto-generated)
├── index.js             # Server entry point ⭐
├── package.json         # Dependencies
├── vite.config.ts       # Build configuration
├── .env                 # Environment variables
└── node_modules/        # Dependencies (auto-generated)
```

## Testing

- **Health Check**: https://app.zuasoko.com/health
- **API Status**: https://app.zuasoko.com/api/status
- **Main App**: https://app.zuasoko.com/

## Troubleshooting

If the application doesn't start:
1. Check that `index.js` is set as the startup file
2. Verify PORT is set to 5000
3. Ensure all environment variables are configured
4. Check that `npm run build` completed successfully

The application will automatically serve the React frontend for all routes not starting with `/api`.
