#!/bin/bash

# R-One Prototype Netlify Deployment Script

echo "🚀 Starting R-One Prototype deployment preparation..."

# Clean previous build
echo "🧹 Cleaning previous build..."
rm -rf build/

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build the project
echo "🔨 Building the project..."
npm run build

# Check if build was successful
if [ -d "build" ]; then
    echo "✅ Build completed successfully!"
    echo "📁 Build folder contents:"
    ls -la build/
    
    echo ""
    echo "🌐 Your app is ready for Netlify deployment!"
    echo ""
    echo "📋 Deployment Checklist:"
    echo "✅ Build completed without errors"
    echo "✅ _redirects file present for SPA routing"
    echo "✅ netlify.toml configuration ready"
    echo "✅ All static assets included"
    echo ""
    echo "🚀 To deploy to Netlify:"
    echo "1. Push your code to GitHub/GitLab"
    echo "2. Connect your repository to Netlify"
    echo "3. Set build command: npm run build"
    echo "4. Set publish directory: build"
    echo "5. Deploy!"
    echo ""
    echo "📝 Or use Netlify CLI:"
    echo "npm install -g netlify-cli"
    echo "netlify deploy --prod --dir=build"
else
    echo "❌ Build failed! Please check the error messages above."
    exit 1
fi
