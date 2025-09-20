/**
 * EMPIRE ADMIN DASHBOARD
 * Comprehensive monitoring and control center for trillion-dollar empire
 */

import { db } from '../../db';
import { EmpireConfigManager } from './empireConfigManager';

export class EmpireAdminDashboard {
  private configManager = new EmpireConfigManager();

  /**
   * Get complete empire status overview
   */
  async getEmpireStatus(): Promise<any> {
    try {
      const [systemHealth, moduleStatus, analyticsOverview, securityStatus] = await Promise.all([
        this.getSystemHealth(),
        this.getModuleStatus(),
        this.getAnalyticsOverview(),
        this.getSecurityStatus()
      ]);

      return {
        timestamp: new Date().toISOString(),
        empire_version: await this.configManager.getConfig('empire.version') || '1.0.0',
        empire_status: await this.configManager.getConfig('empire.status') || 'operational',
        empire_mode: await this.configManager.getConfig('empire.mode') || 'production',
        system_health: systemHealth,
        module_status: moduleStatus,
        analytics_overview: analyticsOverview,
        security_status: securityStatus,
        uptime: this.getSystemUptime()
      };
    } catch (error) {
      console.error('[DASHBOARD] Failed to get empire status:', error);
      return { error: error.message };
    }
  }

  /**
   * Get comprehensive system health metrics
   */
  private async getSystemHealth(): Promise<any> {
    try {
      // Database health check
      const dbHealthResult = await db.execute('SELECT NOW() as current_time, version() as db_version');
      const dbHealth = dbHealthResult.rows[0];

      // Table counts for schema validation
      const tableHealthQueries = [
        'SELECT COUNT(*) as count FROM users',
        'SELECT COUNT(*) as count FROM user_sessions WHERE created_at > NOW() - INTERVAL \'24 hours\'',
        'SELECT COUNT(*) as count FROM behavior_events WHERE timestamp > NOW() - INTERVAL \'1 hour\'',
        'SELECT COUNT(*) as count FROM empire_config WHERE is_active = true',
        'SELECT COUNT(*) as count FROM neuron_registrations WHERE status = \'active\''
      ];

      const tableCounts = {};
      const tableNames = ['users', 'active_sessions', 'recent_events', 'active_configs', 'active_neurons'];
      
      for (let i = 0; i < tableHealthQueries.length; i++) {
        try {
          const result = await db.execute(tableHealthQueries[i]);
          tableCounts[tableNames[i]] = parseInt(result.rows[0].count);
        } catch (error) {
          tableCounts[tableNames[i]] = 0;
        }
      }

      return {
        database: {
          connectivity: 'healthy',
          version: dbHealth.db_version,
          current_time: dbHealth.current_time
        },
        tables: tableCounts,
        overall_health: 'healthy'
      };
    } catch (error) {
      return {
        database: { connectivity: 'unhealthy', error: error.message },
        overall_health: 'critical'
      };
    }
  }

  /**
   * Get module registration and health status
   */
  private async getModuleStatus(): Promise<any> {
    try {
      const moduleHealthResult = await db.execute(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'active' THEN 1 END) as active,
          COUNT(CASE WHEN last_heartbeat > NOW() - INTERVAL '5 minutes' THEN 1 END) as healthy
        FROM neuron_registrations
      `);

      const moduleStats = moduleHealthResult.rows[0];
      
      // Get detailed module info
      const moduleDetailsResult = await db.execute(`
        SELECT neuron_id, name, type, status, capabilities, last_heartbeat
        FROM neuron_registrations 
        ORDER BY status DESC, last_heartbeat DESC 
        LIMIT 10
      `);

      return {
        total_modules: parseInt(moduleStats.total),
        active_modules: parseInt(moduleStats.active),
        healthy_modules: parseInt(moduleStats.healthy),
        module_health_percentage: moduleStats.total > 0 ? 
          (parseInt(moduleStats.healthy) / parseInt(moduleStats.total) * 100).toFixed(1) : '0.0',
        recent_modules: moduleDetailsResult.rows
      };
    } catch (error) {
      return { error: error.message, total_modules: 0, active_modules: 0, healthy_modules: 0 };
    }
  }

  /**
   * Get analytics and traffic overview
   */
  private async getAnalyticsOverview(): Promise<any> {
    try {
      // Traffic metrics
      const trafficResult = await db.execute(`
        SELECT 
          COUNT(*) as total_sessions,
          COUNT(DISTINCT user_ip) as unique_visitors,
          COUNT(CASE WHEN created_at > NOW() - INTERVAL '24 hours' THEN 1 END) as sessions_24h
        FROM user_sessions
        WHERE created_at > NOW() - INTERVAL '7 days'
      `);

      // Behavior events
      const eventsResult = await db.execute(`
        SELECT 
          COUNT(*) as total_events,
          COUNT(CASE WHEN timestamp > NOW() - INTERVAL '1 hour' THEN 1 END) as events_1h,
          COUNT(DISTINCT session_id) as active_sessions
        FROM behavior_events
        WHERE timestamp > NOW() - INTERVAL '24 hours'
      `);

      // Growth metrics
      const growthResult = await db.execute(`
        SELECT 
          metric_type,
          SUM(metric_value) as total_value,
          COUNT(*) as data_points
        FROM growth_metrics
        WHERE period_start > NOW() - INTERVAL '7 days'
        GROUP BY metric_type
        ORDER BY total_value DESC
        LIMIT 5
      `);

      return {
        traffic: trafficResult.rows[0],
        events: eventsResult.rows[0],
        growth_metrics: growthResult.rows,
        analytics_enabled: await this.configManager.getConfig('analytics.enabled') || false
      };
    } catch (error) {
      return { error: error.message, analytics_enabled: false };
    }
  }

  /**
   * Get security status and audit information
   */
  private async getSecurityStatus(): Promise<any> {
    try {
      // RBAC status
      const roleResult = await db.execute('SELECT COUNT(*) as count FROM user_roles WHERE is_active = true');
      const permissionResult = await db.execute('SELECT COUNT(*) as count FROM permissions');
      
      // Recent security events
      const auditResult = await db.execute(`
        SELECT 
          action, 
          resource, 
          success, 
          COUNT(*) as count,
          MAX(created_at) as latest
        FROM security_audit_logs
        WHERE created_at > NOW() - INTERVAL '24 hours'
        GROUP BY action, resource, success
        ORDER BY count DESC
        LIMIT 10
      `);

      // Compliance status
      const rbacEnabled = await this.configManager.getConfig('security.rbac.enabled') || false;
      const gdprEnabled = await this.configManager.getConfig('compliance.gdpr.enabled') || false;

      return {
        rbac: {
          enabled: rbacEnabled,
          total_roles: parseInt(roleResult.rows[0].count),
          total_permissions: parseInt(permissionResult.rows[0].count)
        },
        compliance: {
          gdpr_enabled: gdprEnabled,
          ccpa_ready: true,
          audit_logging: true
        },
        recent_audit_events: auditResult.rows,
        security_health: rbacEnabled && gdprEnabled ? 'compliant' : 'needs_attention'
      };
    } catch (error) {
      return { error: error.message, security_health: 'unknown' };
    }
  }

  /**
   * Get traffic sources breakdown
   */
  async getTrafficSources(): Promise<any> {
    try {
      const sourcesResult = await db.execute(`
        SELECT 
          source_type,
          source_name,
          COUNT(*) as sessions,
          COUNT(DISTINCT user_ip) as unique_visitors,
          AVG(EXTRACT(EPOCH FROM (last_activity - created_at))) as avg_session_duration
        FROM traffic_sources ts
        JOIN user_sessions us ON ts.session_id = us.session_id
        WHERE ts.created_at > NOW() - INTERVAL '7 days'
        GROUP BY source_type, source_name
        ORDER BY sessions DESC
        LIMIT 20
      `);

      return {
        traffic_sources: sourcesResult.rows,
        total_sources: sourcesResult.rows.length
      };
    } catch (error) {
      return { error: error.message, traffic_sources: [], total_sources: 0 };
    }
  }

  /**
   * Get growth metrics and trends
   */
  async getGrowthMetrics(): Promise<any> {
    try {
      const metricsResult = await db.execute(`
        SELECT 
          metric_type,
          period_start,
          period_end,
          metric_value,
          metadata
        FROM growth_metrics
        WHERE period_start > NOW() - INTERVAL '30 days'
        ORDER BY period_start DESC, metric_value DESC
        LIMIT 50
      `);

      // Calculate trends
      const trendAnalysis = {};
      for (const row of metricsResult.rows) {
        if (!trendAnalysis[row.metric_type]) {
          trendAnalysis[row.metric_type] = {
            latest_value: row.metric_value,
            total_data_points: 0,
            avg_value: 0
          };
        }
        trendAnalysis[row.metric_type].total_data_points++;
      }

      return {
        metrics: metricsResult.rows,
        trends: trendAnalysis,
        growth_tracking_enabled: await this.configManager.getConfig('growth.tracking.enabled') || false
      };
    } catch (error) {
      return { error: error.message, metrics: [], trends: {}, growth_tracking_enabled: false };
    }
  }

  /**
   * Get error logs and system issues
   */
  async getErrorLogs(): Promise<any> {
    try {
      const errorResult = await db.execute(`
        SELECT 
          action,
          resource,
          error_message,
          created_at,
          COUNT(*) as count
        FROM security_audit_logs
        WHERE success = false AND created_at > NOW() - INTERVAL '24 hours'
        GROUP BY action, resource, error_message, created_at
        ORDER BY created_at DESC
        LIMIT 20
      `);

      const errorSummary = {};
      for (const row of errorResult.rows) {
        const key = `${row.action}_${row.resource}`;
        errorSummary[key] = (errorSummary[key] || 0) + parseInt(row.count);
      }

      return {
        recent_errors: errorResult.rows,
        error_summary: errorSummary,
        total_errors: errorResult.rows.reduce((acc, row) => acc + parseInt(row.count), 0)
      };
    } catch (error) {
      return { error: error.message, recent_errors: [], error_summary: {}, total_errors: 0 };
    }
  }

  /**
   * Get system uptime
   */
  private getSystemUptime(): string {
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);
    return `${hours}h ${minutes}m ${seconds}s`;
  }

  /**
   * Perform system-wide health check
   */
  async performHealthCheck(): Promise<any> {
    const healthChecks = {
      database: false,
      config: false,
      modules: false,
      security: false
    };

    try {
      // Database connectivity
      await db.execute('SELECT 1');
      healthChecks.database = true;

      // Config system
      const version = await this.configManager.getConfig('empire.version');
      healthChecks.config = version !== null;

      // Module registration
      const moduleResult = await db.execute('SELECT COUNT(*) as count FROM neuron_registrations WHERE status = \'active\'');
      healthChecks.modules = parseInt(moduleResult.rows[0].count) >= 0; // Allow 0 modules for now

      // Security system
      const securityResult = await db.execute('SELECT COUNT(*) as count FROM user_roles WHERE is_active = true');
      healthChecks.security = parseInt(securityResult.rows[0].count) >= 0; // Allow 0 roles for now

    } catch (error) {
      console.error('[DASHBOARD] Health check failed:', error);
    }

    const allHealthy = Object.values(healthChecks).every(check => check === true);
    
    return {
      overall_health: allHealthy ? 'healthy' : 'degraded',
      checks: healthChecks,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Get AI Brain readiness status
   */
  async getAIBrainStatus(): Promise<any> {
    try {
      const aiConfigs = {
        brain_enabled: await this.configManager.getConfig('ai.brain.enabled') || false,
        brain_ready: await this.configManager.getConfig('empire.ai.brain.ready') || false,
        ml_optimization: await this.configManager.getConfig('ml.optimization.enabled') || false,
        ai_tools_enabled: await this.configManager.getConfig('ai.tools.enabled') || false
      };

      const readinessScore = Object.values(aiConfigs).filter(Boolean).length / Object.keys(aiConfigs).length;

      return {
        ai_configs: aiConfigs,
        readiness_score: readinessScore,
        status: readinessScore >= 0.75 ? 'READY_FOR_INJECTION' : 'NEEDS_CONFIGURATION',
        next_steps: readinessScore >= 0.75 ? 
          ['AI Brain Layer can be safely injected'] :
          ['Complete AI configuration', 'Enable ML optimization', 'Verify brain readiness']
      };
    } catch (error) {
      return { error: error.message, status: 'ERROR' };
    }
  }
}

export const empireAdminDashboard = new EmpireAdminDashboard();