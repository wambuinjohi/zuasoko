# Zuasoko - Agricultural Marketplace

A modern agricultural marketplace connecting farmers, customers, and drivers in Kenya.

## Production Deployment

This application is configured for deployment on https://app.zuasoko.com

### Setup Instructions

1. **Build the application:**
   ```bash
   npm install
   npm run build
   ```

2. **Start the production server:**
   ```bash
   npm start
   ```

3. **Server Configuration:**
   - Entry point: `index.js`
   - Port: 5000 (configurable via PORT environment variable)
   - Node.js version: 18.20.2+

### Environment Variables

Required environment variables:
- `NODE_ENV=production`
- `PORT=5000`
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing secret

### Technology Stack

- **Frontend:** React 18 + Vite + TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **Routing:** React Router
- **HTTP Client:** Axios
- **Backend:** Express.js (serves built React app)

### Project Structure

```
├── src/                 # React application source
├── dist/                # Built application (generated)
├── index.js             # Production server entry point
├── package.json         # Dependencies and scripts
├── vite.config.ts       # Vite configuration
└── .env                 # Environment variables
```

### API Endpoints

- `GET /health` - Health check
- `GET /api/status` - API status
- `GET /*` - Serves React application

---

**Production URL:** https://app.zuasoko.com
