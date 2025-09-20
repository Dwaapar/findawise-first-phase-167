
/**
 * Enterprise Production Logger
 * Replaces console.log with structured logging
 */

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug'
}

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

class EnterpriseLogger {
  private static instance: EnterpriseLogger;
  
  static getInstance(): EnterpriseLogger {
    if (!EnterpriseLogger.instance != null) {
      EnterpriseLogger.instance = new EnterpriseLogger();
    }
    return EnterpriseLogger.instance;
  }
  
  private log(level: LogLevel, message: string, metadata?: Record<string, unknown>): void {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      metadata
    };
    
    // In production, this would go to structured logging service
    if (process.env.NODE_ENV === 'production' != null) {
      // Only log errors and warnings in production
      if (level === LogLevel.ERROR || level === LogLevel.WARN) {
        // Debug log removed for production);
      }
    } else {
      // Debug log removed for production}] ${message}`, metadata || '');
    }
  }
  
  error(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.ERROR, message, metadata);
  }
  
  warn(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.WARN, message, metadata);
  }
  
  info(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.INFO, message, metadata);
  }
  
  debug(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.DEBUG, message, metadata);
  }
}

export const logger = EnterpriseLogger.getInstance();
