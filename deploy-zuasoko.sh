#!/bin/bash

# Zuasoko Deployment Script for app.zuasoko.com
# This script prepares and packages the application for deployment

echo "🚀 Preparing Zuasoko for deployment to app.zuasoko.com..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d 'v' -f 2 | cut -d '.' -f 1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

print_success "Node.js version check passed: $(node -v)"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    print_status "Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        print_error "Failed to install dependencies"
        exit 1
    fi
    print_success "Dependencies installed"
else
    print_status "Dependencies already installed"
fi

# Build the application
print_status "Building production application..."
npm run build
if [ $? -ne 0 ]; then
    print_error "Build failed"
    exit 1
fi
print_success "Application built successfully"

# Create deployment directory
DEPLOY_DIR="zuasoko-deployment-$(date +%Y%m%d-%H%M%S)"
print_status "Creating deployment package: $DEPLOY_DIR"
mkdir -p "$DEPLOY_DIR"

# Copy essential files
print_status "Copying files to deployment package..."

# Server files
cp index.production.js "$DEPLOY_DIR/"
cp index.js "$DEPLOY_DIR/" # Fallback server
cp server.js "$DEPLOY_DIR/" # CommonJS fallback
cp package.json "$DEPLOY_DIR/"
cp package-lock.json "$DEPLOY_DIR/"

# Environment configuration
cp .env.production "$DEPLOY_DIR/"

# Built application
cp -r dist "$DEPLOY_DIR/"

# Documentation
cp DEPLOYMENT_PACKAGE_README.md "$DEPLOY_DIR/"

# Optional files for debugging
if [ -f "public/test-api.html" ]; then
    mkdir -p "$DEPLOY_DIR/public"
    cp public/test-api.html "$DEPLOY_DIR/public/"
fi

# Create logs directory
mkdir -p "$DEPLOY_DIR/logs"

# Create deployment instructions
cat > "$DEPLOY_DIR/DEPLOY.sh" << 'EOF'
#!/bin/bash
echo "🚀 Deploying Zuasoko to production..."

# Install production dependencies
echo "Installing dependencies..."
npm install --production

# Make server executable
chmod +x index.production.js
chmod +x index.js
chmod +x server.js

echo "✅ Deployment ready!"
echo ""
echo "To start the server:"
echo "  node index.production.js"
echo ""
echo "To test the deployment:"
echo "  curl http://localhost:5000/health"
echo "  curl http://localhost:5000/api/status"
echo ""
echo "Open browser to: https://app.zuasoko.com"
EOF

chmod +x "$DEPLOY_DIR/DEPLOY.sh"

# Create file listing
print_status "Creating deployment manifest..."
cat > "$DEPLOY_DIR/DEPLOYMENT_MANIFEST.txt" << EOF
Zuasoko Deployment Package
Created: $(date)
Node.js Version: $(node -v)
NPM Version: $(npm -v)

ESSENTIAL FILES:
✓ index.production.js       - Main production server
✓ package.json             - Dependencies manifest
✓ package-lock.json        - Locked dependency versions
✓ .env.production          - Production environment config
✓ dist/                    - Built React application
✓ DEPLOYMENT_PACKAGE_README.md - Deployment instructions

DEPLOYMENT FILES:
✓ DEPLOY.sh                - Server setup script
✓ logs/                    - Log directory (empty)

FALLBACK FILES:
✓ index.js                 - Development server (more logging)
✓ server.js                - CommonJS fallback server

OPTIONAL FILES:
$([ -f "$DEPLOY_DIR/public/test-api.html" ] && echo "✓ public/test-api.html    - API testing tool" || echo "⊘ public/test-api.html    - Not included")

DEPLOYMENT STEPS:
1. Upload entire '$DEPLOY_DIR' directory to your server
2. Run: bash DEPLOY.sh
3. Start: node index.production.js
4. Verify: curl https://app.zuasoko.com/health

TOTAL FILES: $(find "$DEPLOY_DIR" -type f | wc -l)
PACKAGE SIZE: $(du -sh "$DEPLOY_DIR" | cut -f1)
EOF

# Calculate package size and file count
PACKAGE_SIZE=$(du -sh "$DEPLOY_DIR" | cut -f1)
FILE_COUNT=$(find "$DEPLOY_DIR" -type f | wc -l)

print_success "Deployment package created successfully!"
echo ""
echo "📦 Package Details:"
echo "   Directory: $DEPLOY_DIR"
echo "   Size: $PACKAGE_SIZE"
echo "   Files: $FILE_COUNT"
echo ""
echo "📋 Next Steps:"
echo "   1. Upload the '$DEPLOY_DIR' directory to your server"
echo "   2. Run: cd $DEPLOY_DIR && bash DEPLOY.sh"
echo "   3. Start: node index.production.js"
echo "   4. Test: curl https://app.zuasoko.com/health"
echo ""
echo "📖 For detailed instructions, see: $DEPLOY_DIR/DEPLOYMENT_PACKAGE_README.md"

# Optional: Create archive
read -p "Do you want to create a ZIP archive? (y/N): " create_zip
if [[ $create_zip =~ ^[Yy]$ ]]; then
    print_status "Creating ZIP archive..."
    zip -r "$DEPLOY_DIR.zip" "$DEPLOY_DIR" > /dev/null
    print_success "Archive created: $DEPLOY_DIR.zip"
fi

print_success "🎉 Zuasoko is ready for deployment to app.zuasoko.com!"
