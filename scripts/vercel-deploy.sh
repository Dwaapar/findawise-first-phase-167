#!/bin/bash

echo "▲ Preparing Vercel deployment..."

# Ensure we have the Vercel CLI
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Install it first:"
    echo "npm install -g vercel"
    exit 1
fi

# Build the application
echo "🔨 Building application..."
npm run build

# Set up environment variables
echo "🔧 Setting up environment variables..."
echo "Please ensure these environment variables are set in Vercel:"
echo "- DATABASE_URL (PostgreSQL connection string)"
echo "- NODE_ENV=production"
echo "- OPENAI_API_KEY (if using AI features)"
echo "- SENDGRID_API_KEY (if using email)"
echo "- STRIPE_SECRET_KEY (if using payments)"

# Deploy to Vercel
echo "🚀 Deploying to Vercel..."
vercel --prod

echo "✅ Vercel deployment initiated!"
echo "🌐 Your app will be available at your Vercel domain"