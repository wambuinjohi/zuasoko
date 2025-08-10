#!/bin/bash

# Production startup script for Zuasoko application
# Use this script on your shared server for easy deployment

echo "🚀 Starting Zuasoko Production Deployment..."

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+ on your server."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version is $NODE_VERSION. Please upgrade to Node.js 18+."
    exit 1
fi

echo "✅ Node.js version $(node -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Build frontend
echo "🔨 Building frontend..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Failed to build frontend"
    exit 1
fi

# Create logs directory
mkdir -p logs

# Set production environment
export NODE_ENV=production
export PORT=${PORT:-5000}

echo "✅ Build completed successfully"
echo "🌟 Starting application on port $PORT..."
echo "📊 Admin access: +254722241745 / password123"
echo "📝 Logs will be written to: ./logs/"
echo ""

# Start the application
npm start
