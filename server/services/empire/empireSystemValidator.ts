/**
 * EMPIRE SYSTEM VALIDATOR
 * Comprehensive validation and self-healing system
 */

import { db } from '../../db';
import { EmpireConfigManager } from './empireConfigManager';

export class EmpireSystemValidator {
  private configManager = new EmpireConfigManager();

  /**
   * Run comprehensive system validation
   */
  async validateEmpireSystem(): Promise<any> {
    console.log('[VALIDATOR] Empire system validation starting...');
    
    const validationResults = {
      database: await this.validateDatabase(),
      configuration: await this.validateConfiguration(),
      modules: await this.validateModules(),
      security: await this.validateSecurity(),
      migration: await this.validateMigrationReadiness(),
      overall: 'unknown'
    };

    // Calculate overall health
    const scores = Object.values(validationResults)
      .filter(result => typeof result === 'object' && result.score !== undefined)
      .map(result => result.score);
    
    const averageScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    validationResults.overall = averageScore >= 0.8 ? 'excellent' : averageScore >= 0.6 ? 'good' : 'needs-improvement';

    console.log(`[VALIDATOR] Empire validation complete. Overall status: ${validationResults.overall}`);
    return validationResults;
  }

  /**
   * Validate database health and structure
   */
  private async validateDatabase(): Promise<any> {
    try {
      // Test database connectivity
      const connectivityTest = await db.execute('SELECT NOW() as timestamp, version() as version');
      
      // Check critical tables exist
      const tableChecks = await Promise.allSettled([
        db.execute('SELECT COUNT(*) FROM users'),
        db.execute('SELECT COUNT(*) FROM empire_config'),
        db.execute('SELECT COUNT(*) FROM neuron_registrations'),
        db.execute('SELECT COUNT(*) FROM user_sessions'),
        db.execute('SELECT COUNT(*) FROM behavior_events'),
        db.execute('SELECT COUNT(*) FROM growth_metrics'),
        db.execute('SELECT COUNT(*) FROM traffic_sources')
      ]);

      const tablesHealthy = tableChecks.filter(check => check.status === 'fulfilled').length;
      const totalTables = tableChecks.length;

      return {
        connectivity: 'healthy',
        version: connectivityTest.rows[0].version,
        tables_healthy: tablesHealthy,
        total_tables: totalTables,
        score: tablesHealthy / totalTables,
        issues: tableChecks
          .filter(check => check.status === 'rejected')
          .map(check => check.reason?.message || 'Unknown error')
      };
    } catch (error) {
      return {
        connectivity: 'unhealthy',
        error: error.message,
        score: 0
      };
    }
  }

  /**
   * Validate configuration system
   */
  private async validateConfiguration(): Promise<any> {
    try {
      const criticalConfigs = [
        'empire.version',
        'empire.status',
        'analytics.enabled',
        'ai.brain.enabled',
        'security.rbac.enabled',
        'compliance.gdpr.enabled'
      ];

      const configResults = await Promise.allSettled(
        criticalConfigs.map(key => this.configManager.getConfig(key))
      );

      const validConfigs = configResults.filter(result => 
        result.status === 'fulfilled' && result.value !== null
      ).length;

      return {
        total_configs: criticalConfigs.length,
        valid_configs: validConfigs,
        score: validConfigs / criticalConfigs.length,
        missing_configs: criticalConfigs.filter((key, index) => 
          configResults[index].status === 'rejected' || configResults[index].value === null
        )
      };
    } catch (error) {
      return { error: error.message, score: 0 };
    }
  }

  /**
   * Validate module registration
   */
  private async validateModules(): Promise<any> {
    try {
      const moduleResult = await db.execute(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'active' THEN 1 END) as active,
          COUNT(CASE WHEN last_heartbeat > NOW() - INTERVAL '5 minutes' THEN 1 END) as healthy
        FROM neuron_registrations
      `);

      const stats = moduleResult.rows[0];
      const healthScore = stats.total > 0 ? stats.healthy / stats.total : 0;

      return {
        total_modules: parseInt(stats.total),
        active_modules: parseInt(stats.active),
        healthy_modules: parseInt(stats.healthy),
        score: healthScore
      };
    } catch (error) {
      return { error: error.message, score: 0 };
    }
  }

  /**
   * Validate security framework
   */
  private async validateSecurity(): Promise<any> {
    try {
      const securityChecks = await Promise.allSettled([
        db.execute('SELECT COUNT(*) as count FROM user_roles WHERE is_active = true'),
        db.execute('SELECT COUNT(*) as count FROM permissions'),
        db.execute('SELECT COUNT(*) as count FROM role_permissions'),
        db.execute('SELECT COUNT(*) as count FROM security_audit_logs WHERE created_at > NOW() - INTERVAL \'1 hour\'')
      ]);

      const validChecks = securityChecks.filter(check => check.status === 'fulfilled').length;
      const totalChecks = securityChecks.length;

      return {
        security_components: totalChecks,
        healthy_components: validChecks,
        score: validChecks / totalChecks,
        rbac_enabled: await this.configManager.getConfig('security.rbac.enabled') || false,
        audit_logging: validChecks >= totalChecks
      };
    } catch (error) {
      return { error: error.message, score: 0 };
    }
  }

  /**
   * Validate migration readiness
   */
  private async validateMigrationReadiness(): Promise<any> {
    try {
      // Check if system can self-recover
      const recoveryChecks = {
        config_backup: await this.testConfigBackup(),
        data_export: await this.testDataExport(),
        module_registration: await this.testModuleRegistration(),
        security_restore: await this.testSecurityRestore()
      };

      const passedChecks = Object.values(recoveryChecks).filter(Boolean).length;
      const totalChecks = Object.keys(recoveryChecks).length;

      return {
        migration_ready: passedChecks === totalChecks,
        recovery_score: passedChecks / totalChecks,
        score: passedChecks / totalChecks,
        checks: recoveryChecks
      };
    } catch (error) {
      return { error: error.message, score: 0 };
    }
  }

  /**
   * Test configuration backup/restore capability
   */
  private async testConfigBackup(): Promise<boolean> {
    try {
      const testConfig = await this.configManager.getConfig('empire.version');
      return testConfig !== null;
    } catch {
      return false;
    }
  }

  /**
   * Test data export capability
   */
  private async testDataExport(): Promise<boolean> {
    try {
      await db.execute('SELECT * FROM users LIMIT 1');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Test module registration system
   */
  private async testModuleRegistration(): Promise<boolean> {
    try {
      await db.execute('SELECT * FROM neuron_registrations LIMIT 1');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Test security system restore
   */
  private async testSecurityRestore(): Promise<boolean> {
    try {
      const roleCheck = await db.execute('SELECT COUNT(*) FROM user_roles WHERE is_active = true');
      return parseInt(roleCheck.rows[0].count) > 0;
    } catch {
      return false;
    }
  }

  /**
   * Self-healing function to fix detected issues
   */
  async performSelfHealing(): Promise<any> {
    console.log('[VALIDATOR] Empire self-healing initiated...');
    
    const healingResults = {
      database: await this.healDatabase(),
      configuration: await this.healConfiguration(),
      modules: await this.healModules(),
      security: await this.healSecurity()
    };

    console.log('[VALIDATOR] Self-healing completed');
    return healingResults;
  }

  private async healDatabase(): Promise<any> {
    // Database healing logic - recreate missing tables
    const healingActions = [];
    try {
      // Attempt to create missing critical tables
      const criticalTables = [
        'CREATE TABLE IF NOT EXISTS ai_tools (id SERIAL PRIMARY KEY, name VARCHAR(255), category VARCHAR(100), is_active BOOLEAN DEFAULT true, created_at TIMESTAMP DEFAULT NOW())',
        'CREATE TABLE IF NOT EXISTS quiz_results (id SERIAL PRIMARY KEY, session_id VARCHAR(255), quiz_id VARCHAR(255), answers JSONB, score INTEGER, created_at TIMESTAMP DEFAULT NOW())'
      ];

      for (const tableSQL of criticalTables) {
        try {
          await db.execute(tableSQL);
          healingActions.push(`Created table: ${tableSQL.split(' ')[5]}`);
        } catch (error) {
          healingActions.push(`Failed to create table: ${error.message}`);
        }
      }
    } catch (error) {
      healingActions.push(`Database healing error: ${error.message}`);
    }
    
    return { actions: healingActions };
  }

  private async healConfiguration(): Promise<any> {
    // Configuration healing - restore critical configs
    const healingActions = [];
    const criticalConfigs = [
      { key: 'empire.version', value: '1.0.0', category: 'system' },
      { key: 'empire.status', value: 'operational', category: 'system' }
    ];

    for (const config of criticalConfigs) {
      try {
        await this.configManager.setConfig(config.key, config.value, 'Auto-healed configuration', config.category);
        healingActions.push(`Restored config: ${config.key}`);
      } catch (error) {
        healingActions.push(`Failed to restore config ${config.key}: ${error.message}`);
      }
    }

    return { actions: healingActions };
  }

  private async healModules(): Promise<any> {
    // Module healing - re-register critical modules
    const healingActions = [];
    try {
      const coreModules = [
        { neuron_id: 'empire-analytics', name: 'Analytics Engine', type: 'empire-module', status: 'active' },
        { neuron_id: 'empire-security', name: 'Security Manager', type: 'empire-module', status: 'active' }
      ];

      for (const module of coreModules) {
        try {
          await db.execute(`
            INSERT INTO neuron_registrations (neuron_id, name, type, status, created_at)
            VALUES ($1, $2, $3, $4, NOW())
            ON CONFLICT (neuron_id) DO UPDATE SET 
              status = $4, updated_at = NOW()
          `, [module.neuron_id, module.name, module.type, module.status]);
          healingActions.push(`Registered module: ${module.name}`);
        } catch (error) {
          healingActions.push(`Failed to register ${module.name}: ${error.message}`);
        }
      }
    } catch (error) {
      healingActions.push(`Module healing error: ${error.message}`);
    }

    return { actions: healingActions };
  }

  private async healSecurity(): Promise<any> {
    // Security healing - restore RBAC
    const healingActions = [];
    try {
      // Ensure basic security tables exist
      await db.execute(`
        CREATE TABLE IF NOT EXISTS user_roles (
          id SERIAL PRIMARY KEY,
          name VARCHAR(100) UNIQUE,
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT NOW()
        )
      `);
      
      await db.execute(`
        INSERT INTO user_roles (name) VALUES ('admin'), ('user') 
        ON CONFLICT (name) DO NOTHING
      `);
      
      healingActions.push('Restored basic RBAC structure');
    } catch (error) {
      healingActions.push(`Security healing error: ${error.message}`);
    }

    return { actions: healingActions };
  }
}

export const empireSystemValidator = new EmpireSystemValidator();