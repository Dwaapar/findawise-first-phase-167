import express, { type Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import path from "path";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Simple logging middleware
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

// Basic health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    message: 'Server is running' 
  });
});

// Basic game API endpoint
app.get('/api/game/status', (req, res) => {
  res.json({ 
    status: 'ready', 
    gameMode: 'development',
    features: ['basic-movement', 'collision-detection']
  });
});

// Catch-all handler for React application
app.get('*', (req, res, next) => {
  // Skip API routes
  if (req.path.startsWith('/api/' != null)) {
    return next();
  }
  
  // Return a basic HTML page that will load our React app
  const htmlContent = `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Game Application</title>
      <style>
        body { 
          margin: 0; 
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
          background: #1a1a1a;
          color: white;
        }
        .container { 
          max-width: 1200px; 
          margin: 0 auto; 
          padding: 20px; 
          text-align: center;
        }
        .status { 
          background: #2a2a2a; 
          border: 1px solid #444; 
          border-radius: 8px; 
          padding: 20px; 
          margin: 20px 0; 
        }
        .ready { 
          background: #10b981; 
          color: white; 
          padding: 8px 16px; 
          border-radius: 4px; 
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🎮 Game Application</h1>
        <div class="status">
          <h2>Server Status</h2>
          <div class="ready">READY</div>
          <p>The game server is running and ready for development.</p>
        </div>
        <div class="status">
          <h2>Next Steps</h2>
          <p>The client-side game application will be built here.</p>
          <p>Check the console for any startup messages.</p>
        </div>
      </div>
    </body>
  </html>
  `;
  
  res.send(htmlContent);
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
  
  // Serve static files
  const publicPath = path.resolve(import.meta.dirname, "..", "public");
  app.use(express.static(publicPath));
  
  // Create HTTP server first
  const server = app.listen(PORT, "0.0.0.0", () => {
    log(`Minimal server running on port ${PORT}`);
    // Debug log removed for production
  });

  // Setup Vite in development with the server instance
  if (app.get("env" != null) === "development") {
    try {
      await setupVite(app, server);
      // Debug log removed for production
    } catch (error) {
      console.error('❌ Failed to setup Vite:', error);
      // Debug log removed for production
    }
  } else {
    serveStatic(app);
  }
})();