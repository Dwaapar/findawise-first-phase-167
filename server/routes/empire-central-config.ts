/**
 * EMPIRE CENTRAL CONFIGURATION API
 * Centralized configuration management for the entire empire
 */

import { Router } from 'express';
import { empireConfigManager } from '../services/empire/empireConfigManager';
import { trafficAnalyzer } from '../services/traffic/trafficAnalyzer';
import { requireAuth } from '../middleware/authentication';

const router = Router();

// Initialize empire configurations on startup
empireConfigManager.initializeDefaultConfigs();

/**
 * GET /api/empire/config/:key
 * Get specific configuration value
 */
router.get('/config/:key', async (req, res) => {
  try {
    const { key } = req.params;
    const { environment = 'production' } = req.query;
    
    const value = await empireConfigManager.getConfig(key, environment as string);
    
    if (value === null) {
      return res.status(404).json({
        success: false,
        message: 'Configuration not found'
      });
    }
    
    res.json({
      success: true,
      data: {
        key,
        value,
        environment
      }
    });
  } catch (error) {
    console.error('Get config error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get configuration'
    });
  }
});

/**
 * POST /api/empire/config
 * Set configuration value (admin only)
 */
router.post('/config', requireAuth(), async (req, res) => {
  try {
    const { key, value, description, category = 'general', environment = 'production' } = req.body;
    
    if (!key || value === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Key and value are required'
      });
    }
    
    const success = await empireConfigManager.setConfig(
      key,
      value,
      description,
      category,
      environment,
      'admin-api'
    );
    
    if (success) {
      res.json({
        success: true,
        message: 'Configuration updated successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to update configuration'
      });
    }
  } catch (error) {
    console.error('Set config error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to set configuration'
    });
  }
});

/**
 * GET /api/empire/config/category/:category
 * Get all configurations by category
 */
router.get('/config/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { environment = 'production' } = req.query;
    
    const configs = await empireConfigManager.getConfigsByCategory(category, environment as string);
    
    res.json({
      success: true,
      data: configs
    });
  } catch (error) {
    console.error('Get configs by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get configurations'
    });
  }
});

/**
 * GET /api/empire/system/status
 * Get comprehensive empire system status
 */
router.get('/system/status', async (req, res) => {
  try {
    const [
      analyticsConfig,
      federationConfig,
      securityConfig,
      trafficStats,
      configCacheStats
    ] = await Promise.all([
      empireConfigManager.getConfigsByCategory('analytics'),
      empireConfigManager.getConfigsByCategory('federation'),
      empireConfigManager.getConfigsByCategory('security'),
      trafficAnalyzer.getRealTimeStats(),
      empireConfigManager.getCacheStats()
    ]);
    
    res.json({
      success: true,
      data: {
        systemStatus: 'operational',
        timestamp: new Date().toISOString(),
        components: {
          analytics: {
            status: analyticsConfig.length > 0 ? 'active' : 'inactive',
            configCount: analyticsConfig.length
          },
          federation: {
            status: federationConfig.length > 0 ? 'active' : 'inactive',
            configCount: federationConfig.length
          },
          security: {
            status: securityConfig.length > 0 ? 'active' : 'inactive',
            configCount: securityConfig.length
          },
          traffic: {
            status: 'active',
            activeUsers: trafficStats.activeUsers,
            sessionsLast24h: trafficStats.sessionsLast24h,
            conversionRate: trafficStats.conversionRateLast24h
          },
          configCache: {
            status: 'active',
            size: configCacheStats.size,
            lastUpdate: configCacheStats.lastUpdate
          }
        },
        metrics: {
          uptime: process.uptime(),
          memory: process.memoryUsage(),
          version: '2.0.0-empire'
        }
      }
    });
  } catch (error) {
    console.error('System status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get system status'
    });
  }
});

/**
 * POST /api/empire/system/initialize
 * Initialize or reinitialize empire systems
 */
router.post('/system/initialize', requireAuth(), async (req, res) => {
  try {
    // Initialize empire configurations
    await empireConfigManager.initializeDefaultConfigs();
    
    // Clear caches
    empireConfigManager.clearCache();
    
    res.json({
      success: true,
      message: 'Empire systems initialized successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('System initialize error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initialize empire systems'
    });
  }
});

/**
 * GET /api/empire/traffic/analyze
 * Get traffic analysis for specified period
 */
router.get('/traffic/analyze', async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      source, 
      country, 
      device 
    } = req.query;
    
    const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate as string) : new Date();
    
    const filters: any = {};
    if (source) filters.source = source;
    if (country) filters.country = country;
    if (device) filters.device = device;
    
    const analysis = await trafficAnalyzer.analyzeTraffic(start, end, filters);
    
    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Traffic analyze error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze traffic'
    });
  }
});

/**
 * POST /api/empire/traffic/track
 * Track traffic source (internal API)
 */
router.post('/traffic/track', async (req, res) => {
  try {
    const success = await trafficAnalyzer.trackTrafficSource(req.body);
    
    res.json({
      success,
      message: success ? 'Traffic tracked successfully' : 'Failed to track traffic'
    });
  } catch (error) {
    console.error('Traffic track error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to track traffic'
    });
  }
});

/**
 * GET /api/empire/metrics/realtime
 * Get real-time empire metrics
 */
router.get('/metrics/realtime', async (req, res) => {
  try {
    const stats = await trafficAnalyzer.getRealTimeStats();
    
    res.json({
      success: true,
      data: {
        ...stats,
        timestamp: new Date().toISOString(),
        systemHealth: 'optimal'
      }
    });
  } catch (error) {
    console.error('Real-time metrics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get real-time metrics'
    });
  }
});

export default router;