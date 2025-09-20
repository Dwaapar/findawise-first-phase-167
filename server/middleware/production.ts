import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

// Production security middleware
export const productionSecurity = () => [
  // Security headers
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "https:", "wss:"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }),

  // Rate limiting
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
      error: 'Too many requests from this IP, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  }),
];

// Health check middleware
export const healthCheck = async (req: Request, res: Response, next: NextFunction) => {
  if (req.path === '/api/health') {
    try {
      // Import here to avoid circular dependencies
      const { testDatabaseConnection } = await import('../config/database.js');
      const isDatabaseConnected = await testDatabaseConnection();
      
      const healthStatus = {
        status: isDatabaseConnected ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        version: '2.0.0-enterprise',
        environment: process.env.NODE_ENV || 'unknown',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        platform: process.platform,
        database: isDatabaseConnected ? 'connected' : 'disconnected',
      };

      res.status(isDatabaseConnected ? 200 : 503).json(healthStatus);
      return;
    } catch (error) {
      res.status(503).json({
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: 'Health check failed',
        database: 'error',
      });
      return;
    }
  }
  
  next();
};

// Error handling middleware for production
export const productionErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Production error:', err);

  // Don't leak error details in production
  if (process.env.NODE_ENV === 'production') {
    res.status(500).json({
      error: 'Internal server error',
      timestamp: new Date().toISOString(),
    });
  } else {
    res.status(500).json({
      error: err.message,
      stack: err.stack,
      timestamp: new Date().toISOString(),
    });
  }
};

// CORS configuration for production
export const corsConfig = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    // Build allowed origins from environment variables
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      process.env.RAILWAY_PUBLIC_DOMAIN && `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`,
      process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
      'http://localhost:3000',
      'http://localhost:5000',
      'https://localhost:3000',
      'https://localhost:5000',
    ];

    // Add ALLOWED_ORIGINS if specified (comma-separated)
    if (process.env.ALLOWED_ORIGINS) {
      allowedOrigins.push(...process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim()));
    }

    const filteredOrigins = allowedOrigins.filter(Boolean);

    if (filteredOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`CORS: Origin ${origin} not in allowed list:`, filteredOrigins);
      callback(new Error('Not allowed by CORS'), false);
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
};