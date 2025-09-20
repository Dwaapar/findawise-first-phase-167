#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 Building for production deployment...');

// Clean previous builds
console.log('🧹 Cleaning previous builds...');
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}

// Build frontend
console.log('⚛️  Building React frontend...');
execSync('npm run build', { stdio: 'inherit' });

// Ensure public directory exists for static serving
const publicPath = path.resolve('dist', 'public');
const serverPublicPath = path.resolve('server', 'public');

// Copy assets instead of symlinking for better compatibility
if (fs.existsSync(publicPath) && !fs.existsSync(serverPublicPath)) {
  console.log('📁 Copying static assets...');
  fs.cpSync(publicPath, serverPublicPath, { recursive: true });
}

// Copy essential files
console.log('📋 Copying configuration files...');
const filesToCopy = [
  'package.json',
  '.env.example'
];

filesToCopy.forEach(file => {
  if (fs.existsSync(file)) {
    fs.copyFileSync(file, path.join('dist', file));
  }
});

console.log('✅ Production build complete!');
console.log('📦 Ready for Railway and Vercel deployment');