#!/bin/bash

echo "🚂 Preparing Railway deployment..."

# Ensure we have the Railway CLI
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Install it first:"
    echo "npm install -g @railway/cli"
    exit 1
fi

# Build the application
echo "🔨 Building application..."
npm run build

# Set up environment variables
echo "🔧 Setting up environment variables..."
echo "Please ensure these environment variables are set in Railway:"
echo "- DATABASE_URL (PostgreSQL connection string)"
echo "- NODE_ENV=production"
echo "- FRONTEND_URL (your Railway domain)"

# Deploy to Railway
echo "🚀 Deploying to Railway..."
railway up

echo "✅ Railway deployment initiated!"
echo "🌐 Your app will be available at your Railway domain"