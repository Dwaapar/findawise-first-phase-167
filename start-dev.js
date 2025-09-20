#!/usr/bin/env node
const { spawn } = require('child_process');

// Set environment variable
process.env.NODE_ENV = 'development';

// Run tsx with server/index.ts
const tsx = spawn('npx', ['tsx', 'server/index.ts'], {
  stdio: 'inherit',
  env: process.env
});

tsx.on('close', (code) => {
  console.log(`tsx process exited with code ${code}`);
  process.exit(code);
});

tsx.on('error', (err) => {
  console.error('Failed to start tsx:', err);
  process.exit(1);
});