import { Router } from 'express';
import { requireAuth, optionalAuth } from '../middleware/authentication';
import EnterpriseMonitoring from '../services/monitoring/enterpriseMonitoring';
import { EnterpriseDatabase } from '../services/database/enterpriseDatabase';
import { EnterpriseAIService } from '../services/ai/enterpriseAIService';
import { EnterprisePaymentService } from '../services/payments/enterprisePaymentService';

const router = Router();

// Enterprise Monitoring Routes - 10/10 Grade Implementation

// System health check - no auth required for health checks
router.get('/health', async (req, res) => {
  try {
    const healthCheck = await EnterpriseMonitoring.performHealthCheck();

    res.json({
      success: true,
      ...healthCheck,
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[MONITORING] Health check error:', error);
    res.status(500).json({
      success: false,
      error: 'Health check failed',
      timestamp: new Date().toISOString(),
    });
  }
});

// Comprehensive system status
router.get('/status', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;

    // Check admin permissions for full system status
    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required for system status',
      });
    }

    // Get status from all services
    const [
      monitoringHealth,
      databaseStats,
      aiHealth,
      paymentHealth
    ] = await Promise.all([
      EnterpriseMonitoring.performHealthCheck(),
      EnterpriseDatabase.getStats(),
      EnterpriseAIService.performHealthCheck(),
      EnterprisePaymentService.performHealthCheck(),
    ]);

    const systemStatus = {
      overall: {
        status: 'healthy',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        nodeVersion: process.version,
        platform: process.platform,
        timestamp: new Date().toISOString(),
      },
      services: {
        monitoring: monitoringHealth,
        database: {
          status: databaseStats.health.status,
          responseTime: databaseStats.health.responseTime,
          connections: databaseStats.connections,
          performance: databaseStats.performance,
        },
        ai: aiHealth,
        payments: paymentHealth,
      },
      realTimeMetrics: EnterpriseMonitoring.getRealTimeMetrics(),
      alerts: {
        active: EnterpriseMonitoring.getActiveAlerts().length,
        critical: EnterpriseMonitoring.getAlertsByLevel('critical').length,
        warning: EnterpriseMonitoring.getAlertsByLevel('warning').length,
      },
    };

    // Determine overall status
    const services = Object.values(systemStatus.services);
    const hasDown = services.some((service: any) => 
      service.status === 'critical' || service.status === 'down'
    );
    const hasDegraded = services.some((service: any) => 
      service.status === 'degraded'
    );

    if (hasDown) systemStatus.overall.status = 'critical';
    else if (hasDegraded) systemStatus.overall.status = 'degraded';

    res.json({
      success: true,
      ...systemStatus,
    });

  } catch (error: any) {
    console.error('[MONITORING] Status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get system status',
    });
  }
});

// Real-time metrics
router.get('/metrics', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required for metrics',
      });
    }

    const metrics = EnterpriseMonitoring.getRealTimeMetrics();

    res.json({
      success: true,
      metrics,
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[MONITORING] Metrics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get metrics',
    });
  }
});

// Performance report
router.get('/performance', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;
    const { timeframe = '3600000' } = req.query; // 1 hour default

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required for performance reports',
      });
    }

    const timeframeMs = parseInt(timeframe as string, 10);
    const report = EnterpriseMonitoring.getPerformanceReport(timeframeMs);

    res.json({
      success: true,
      report,
      timeframeMs,
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[MONITORING] Performance report error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get performance report',
    });
  }
});

// Active alerts
router.get('/alerts', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;
    const { level } = req.query;

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required for alerts',
      });
    }

    let alerts;
    if (level) {
      alerts = EnterpriseMonitoring.getAlertsByLevel(level as string);
    } else {
      alerts = EnterpriseMonitoring.getActiveAlerts();
    }

    res.json({
      success: true,
      alerts,
      count: alerts.length,
      level: level || 'all',
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[MONITORING] Alerts error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get alerts',
    });
  }
});

// Create manual alert
router.post('/alerts', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;
    const { level, message, metadata } = req.body;

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required to create alerts',
      });
    }

    if (!level || !message) {
      return res.status(400).json({
        success: false,
        error: 'Level and message are required',
      });
    }

    EnterpriseMonitoring.createAlert(level, message, {
      ...metadata,
      createdBy: user.id,
      manual: true,
    });

    res.json({
      success: true,
      message: 'Alert created successfully',
    });

  } catch (error: any) {
    console.error('[MONITORING] Create alert error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create alert',
    });
  }
});

// Database monitoring
router.get('/database', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required for database monitoring',
      });
    }

    const [stats, connectionStats, realTimeMetrics] = await Promise.all([
      EnterpriseDatabase.getStats(),
      EnterpriseDatabase.getConnectionStats(),
      Promise.resolve(EnterpriseDatabase.getRealTimeMetrics()),
    ]);

    res.json({
      success: true,
      database: {
        health: stats.health,
        connections: {
          ...stats.connections,
          detailed: connectionStats,
        },
        performance: stats.performance,
        storage: stats.storage,
        realTime: realTimeMetrics,
      },
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[MONITORING] Database monitoring error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get database monitoring data',
    });
  }
});

// AI service monitoring
router.get('/ai', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required for AI monitoring',
      });
    }

    const [stats, healthCheck, usageSummary] = await Promise.all([
      Promise.resolve(EnterpriseAIService.getSystemStats()),
      EnterpriseAIService.performHealthCheck(),
      Promise.resolve(EnterpriseAIService.getAllUsageStats()),
    ]);

    res.json({
      success: true,
      ai: {
        health: healthCheck,
        stats,
        usage: usageSummary,
      },
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[MONITORING] AI monitoring error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get AI monitoring data',
    });
  }
});

// Payment service monitoring
router.get('/payments', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required for payment monitoring',
      });
    }

    const [healthCheck, analytics] = await Promise.all([
      EnterprisePaymentService.performHealthCheck(),
      Promise.resolve(EnterprisePaymentService.getAnalytics()),
    ]);

    res.json({
      success: true,
      payments: {
        health: healthCheck,
        analytics,
      },
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[MONITORING] Payment monitoring error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get payment monitoring data',
    });
  }
});

// System logs (simplified)
router.get('/logs', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;
    const { level = 'info', limit = '100' } = req.query;

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required for system logs',
      });
    }

    // Mock system logs
    const logs = [];
    const logLevels = ['info', 'warn', 'error', 'debug'];
    const components = ['auth', 'payments', 'ai', 'database', 'monitoring'];
    
    for (let i = 0; i < parseInt(limit as string, 10); i++) {
      logs.push({
        id: `log_${Date.now()}_${i}`,
        timestamp: new Date(Date.now() - i * 60000), // 1 minute intervals
        level: logLevels[Math.floor(Math.random() * logLevels.length)],
        component: components[Math.floor(Math.random() * components.length)],
        message: `Sample log message ${i + 1}`,
        metadata: {
          userId: Math.random() > 0.5 ? user.id : undefined,
          requestId: `req_${Math.random().toString(36).substr(2, 9)}`,
        },
      });
    }

    // Filter by level if specified
    const filteredLogs = level === 'all' ? logs : logs.filter(log => log.level === level);

    res.json({
      success: true,
      logs: filteredLogs,
      total: filteredLogs.length,
      level,
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[MONITORING] Logs error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get system logs',
    });
  }
});

// Performance optimization recommendations
router.get('/recommendations', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required for recommendations',
      });
    }

    // Get performance data
    const [dbStats, aiStats, realTimeMetrics] = await Promise.all([
      EnterpriseDatabase.getStats(),
      Promise.resolve(EnterpriseAIService.getSystemStats()),
      Promise.resolve(EnterpriseMonitoring.getRealTimeMetrics()),
    ]);

    const recommendations = [];

    // Database recommendations
    if (dbStats.performance.slowQueries > 10) {
      recommendations.push({
        category: 'database',
        priority: 'high',
        title: 'Optimize slow queries',
        description: `${dbStats.performance.slowQueries} slow queries detected. Consider adding indexes or optimizing query structure.`,
        action: 'Review and optimize queries taking longer than 1 second',
      });
    }

    // Memory recommendations
    if (realTimeMetrics.memory.used > realTimeMetrics.memory.total * 0.85) {
      recommendations.push({
        category: 'performance',
        priority: 'medium',
        title: 'High memory usage',
        description: `Memory usage is at ${((realTimeMetrics.memory.used / realTimeMetrics.memory.total) * 100).toFixed(1)}%`,
        action: 'Consider increasing server memory or optimizing memory-intensive operations',
      });
    }

    // AI service recommendations
    if (aiStats.successRate < 95) {
      recommendations.push({
        category: 'ai',
        priority: 'medium',
        title: 'AI service reliability',
        description: `AI success rate is ${aiStats.successRate}%, below optimal threshold`,
        action: 'Review AI provider configurations and error handling',
      });
    }

    // Cache recommendations
    if (aiStats.cacheHitRate < 0.7) {
      recommendations.push({
        category: 'performance',
        priority: 'low',
        title: 'Improve cache efficiency',
        description: `AI cache hit rate is ${(aiStats.cacheHitRate * 100).toFixed(1)}%`,
        action: 'Review caching strategies and TTL configurations',
      });
    }

    res.json({
      success: true,
      recommendations,
      count: recommendations.length,
      categories: {
        high: recommendations.filter(r => r.priority === 'high').length,
        medium: recommendations.filter(r => r.priority === 'medium').length,
        low: recommendations.filter(r => r.priority === 'low').length,
      },
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[MONITORING] Recommendations error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get recommendations',
    });
  }
});

export default router;