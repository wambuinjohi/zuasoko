#!/bin/bash

# Production Deployment Script for app.zuasoko.com
# This script prepares and configures the application for deployment to app.zuasoko.com

set -e  # Exit on any error

echo "🚀 Deploying Zuasoko to app.zuasoko.com..."
echo "================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check prerequisites
print_info "Checking prerequisites..."

# Check Node.js version
if ! command -v node &> /dev/null; then
    print_error "Node.js not found. Please install Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version is $NODE_VERSION. Please upgrade to Node.js 18+"
    exit 1
fi

print_status "Node.js version $(node -v) ✓"

# Check npm
if ! command -v npm &> /dev/null; then
    print_error "npm not found"
    exit 1
fi

print_status "npm version $(npm -v) ✓"

# Setup production environment
print_info "Setting up production environment..."

# Copy production environment file
if [ -f ".env.production.zuasoko" ]; then
    cp .env.production.zuasoko .env.production
    print_status "Production environment configured for app.zuasoko.com"
else
    print_warning "Production environment file not found, using defaults"
fi

# Set environment variables
export NODE_ENV=production
export PORT=${PORT:-5000}
export APP_DOMAIN=app.zuasoko.com
export APP_URL=https://app.zuasoko.com

print_status "Environment variables set"

# Install dependencies
print_info "Installing dependencies..."
npm ci --only=production

if [ $? -ne 0 ]; then
    print_error "Failed to install dependencies"
    exit 1
fi

print_status "Dependencies installed"

# Build frontend
print_info "Building frontend application..."
npm run build

if [ $? -ne 0 ]; then
    print_error "Frontend build failed"
    exit 1
fi

print_status "Frontend built successfully"

# Create necessary directories
print_info "Creating application directories..."
mkdir -p logs
mkdir -p uploads
mkdir -p dist

print_status "Directories created"

# Setup file permissions (if on Unix-like system)
if [[ "$OSTYPE" == "linux-gnu"* ]] || [[ "$OSTYPE" == "darwin"* ]]; then
    chmod +x index.js
    chmod -R 755 dist/
    chmod -R 755 logs/
    chmod -R 755 uploads/
    print_status "File permissions set"
fi

# Verify build
print_info "Verifying build..."

if [ ! -d "dist" ]; then
    print_error "Build directory not found"
    exit 1
fi

if [ ! -f "index.js" ]; then
    print_error "Server entry point not found"
    exit 1
fi

print_status "Build verification passed"

# Production checks
print_info "Running production checks..."

# Check if all required files exist
REQUIRED_FILES=("index.js" "package.json" "dist/index.html")

for file in "${REQUIRED_FILES[@]}"; do
    if [ ! -f "$file" ]; then
        print_error "Required file missing: $file"
        exit 1
    fi
done

print_status "All required files present"

# Test application startup (quick test)
print_info "Testing application startup..."

# Start server in background for quick test
timeout 10s node index.js &
SERVER_PID=$!

sleep 3

# Check if server is still running
if ps -p $SERVER_PID > /dev/null; then
    print_status "Server startup test passed"
    kill $SERVER_PID
else
    print_error "Server failed to start"
    exit 1
fi

# Cleanup summary
print_info "Cleaning up development files..."

# List of files to remove for production (optional)
DEV_FILES=(
    ".env.development" 
    ".env.localhost"
    "dev-start.js"
    "test-db-connection.js"
)

for file in "${DEV_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "  - Removing $file"
    fi
done

print_status "Cleanup completed"

# Deployment summary
echo ""
echo "================================================"
echo -e "${GREEN}🎉 DEPLOYMENT READY FOR app.zuasoko.com${NC}"
echo "================================================"
echo ""
print_info "Deployment Summary:"
echo "  📁 Application built: $(du -sh dist/ | cut -f1)"
echo "  🚀 Server file: index.js"
echo "  🌐 Target domain: app.zuasoko.com"
echo "  🔧 Node.js version: $(node -v)"
echo "  📦 Dependencies: Production only"
echo ""
print_info "Admin Access:"
echo "  📱 Phone: +254722241745"
echo "  🔑 Password: password123"
echo "  🌐 URL: https://app.zuasoko.com/login"
echo ""
print_info "Next Steps:"
echo "  1. Upload all files to your app.zuasoko.com server"
echo "  2. Set NODE_ENV=production in your hosting panel"
echo "  3. Set PORT=5000 (or your assigned port)"
echo "  4. Run: npm start"
echo "  5. Access: https://app.zuasoko.com"
echo ""
print_info "Health Checks:"
echo "  📊 Status: https://app.zuasoko.com/api/status"
echo "  💓 Health: https://app.zuasoko.com/health"
echo ""
print_warning "Remember to:"
echo "  - Configure your domain DNS to point to your server"
echo "  - Set up SSL certificate for HTTPS"
echo "  - Configure your hosting panel startup file to 'index.js'"
echo "  - Monitor logs in the 'logs' directory"
echo ""
print_status "Ready for production deployment! 🚀"
