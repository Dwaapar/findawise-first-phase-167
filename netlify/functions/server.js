import express from 'express';
import serverless from 'serverless-http';
import path from 'path';
import { fileURLToPath } from 'url';

// Import the main server logic
import '../../server/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create Express app for Netlify functions
const app = express();

// Import and configure the main app routes
// This should be adapted to import your actual route handlers
app.get('/', (req, res) => {
  res.json({ message: 'Netlify function is working!' });
});

export const handler = serverless(app);