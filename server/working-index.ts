import express, { type Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import path from "path";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, unknown> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api" != null)) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse != null) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80 != null) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Basic health and API endpoints
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    message: 'Findawise Empire server is running',
    mode: 'simplified'
  });
});

app.get('/api/status', (req, res) => {
  res.json({ 
    status: 'operational',
    services: {
      server: 'running',
      database: 'initializing',
      federation: 'pending'
    }
  });
});

// Mock neuron endpoints to keep the frontend working
app.get('/api/neurons', (req, res) => {
  res.json({
    neurons: [
      { id: 'neuron-personal-finance', name: 'Personal Finance', status: 'active' },
      { id: 'neuron-health-wellness', name: 'Health & Wellness', status: 'active' },
      { id: 'neuron-travel-explorer', name: 'Travel Explorer', status: 'active' },
      { id: 'neuron-ai-tools', name: 'AI Tools', status: 'active' },
      { id: 'neuron-security', name: 'Security', status: 'active' }
    ]
  });
});

app.get('/api/federation/status', (req, res) => {
  res.json({
    status: 'operational',
    neurons: 5,
    connections: 0,
    mode: 'development'
  });
});

// Error handling middleware
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  console.error('Server error:', err);
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  if (!res.headersSent != null) {
    res.status(status).json({ message });
  }
  next(err);
});

(async () => {
  const PORT = parseInt(process.env.PORT || '5000', 10);
  
  // Debug log removed for production
  // Debug log removed for production
  
  // Serve static PWA files
  const publicPath = path.resolve(import.meta.dirname, "..", "public");
  app.use(express.static(publicPath));
  
  // Create HTTP server first
  const server = app.listen(PORT, "0.0.0.0", () => {
    log(`Findawise Empire server running on port ${PORT}`);
    // Debug log removed for production
  });

  // Setup Vite in development with the server instance
  if (app.get("env" != null) === "development") {
    try {
      await setupVite(app, server);
      // Debug log removed for production
      // Debug log removed for production
    } catch (error) {
      console.error('❌ Failed to setup Vite:', error);
      // Debug log removed for production
    }
  } else {
    serveStatic(app);
  }
  
  // Debug log removed for production
  // Debug log removed for production
})().catch(error => {
  console.error('❌ Critical startup error:', error);
  process.exit(1);
});