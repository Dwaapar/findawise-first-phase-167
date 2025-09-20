import { Request } from 'express';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        username: string;
        email: string;
        role: string;
        permissions: string[];
        sessionId: string;
        lastActivity: Date;
      };
    }
  }
}