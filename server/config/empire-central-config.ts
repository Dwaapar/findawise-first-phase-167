/**
 * EMPIRE CENTRAL CONFIGURATION
 * Core configuration management for the empire architecture
 */

import { empireConfigManager } from '../services/empire/empireConfigManager';

export interface EmpireConfig {
  federation: {
    heartbeatInterval: number;
    timeoutThreshold: number;
    maxRetries: number;
  };
  analytics: {
    retentionDays: number;
    batchSize: number;
    flushInterval: number;
  };
  security: {
    rateLimitRequests: number;
    sessionTimeout: number;
    encryptionEnabled: boolean;
  };
  growth: {
    metricsInterval: number;
    optimizationEnabled: boolean;
    experimentationEnabled: boolean;
  };
  compliance: {
    gdprEnabled: boolean;
    ccpaEnabled: boolean;
    auditLogging: boolean;
  };
}

class EmpireCentralConfig {
  private static instance: EmpireCentralConfig;
  private config: EmpireConfig | null = null;
  private lastUpdate = 0;
  private updateInterval = 300000; // 5 minutes

  static getInstance(): EmpireCentralConfig {
    if (!EmpireCentralConfig.instance) {
      EmpireCentralConfig.instance = new EmpireCentralConfig();
    }
    return EmpireCentralConfig.instance;
  }

  async getConfig(): Promise<EmpireConfig> {
    if (!this.config || Date.now() - this.lastUpdate > this.updateInterval) {
      await this.loadConfig();
    }
    return this.config!;
  }

  private async loadConfig(): Promise<void> {
    try {
      const [
        federationConfig,
        analyticsConfig,
        securityConfig,
        growthConfig,
        complianceConfig
      ] = await Promise.all([
        empireConfigManager.getConfigsByCategory('federation'),
        empireConfigManager.getConfigsByCategory('analytics'),
        empireConfigManager.getConfigsByCategory('security'),
        empireConfigManager.getConfigsByCategory('growth'),
        empireConfigManager.getConfigsByCategory('compliance')
      ]);

      this.config = {
        federation: {
          heartbeatInterval: this.getConfigValue(federationConfig, 'heartbeat.interval', 30000),
          timeoutThreshold: this.getConfigValue(federationConfig, 'timeout.threshold', 60000),
          maxRetries: this.getConfigValue(federationConfig, 'max.retries', 3)
        },
        analytics: {
          retentionDays: this.getConfigValue(analyticsConfig, 'retention.days', 90),
          batchSize: this.getConfigValue(analyticsConfig, 'batch.size', 1000),
          flushInterval: this.getConfigValue(analyticsConfig, 'flush.interval', 10000)
        },
        security: {
          rateLimitRequests: this.getConfigValue(securityConfig, 'rate.limit.requests', 1000),
          sessionTimeout: this.getConfigValue(securityConfig, 'session.timeout', 3600000),
          encryptionEnabled: this.getConfigValue(securityConfig, 'encryption.enabled', true)
        },
        growth: {
          metricsInterval: this.getConfigValue(growthConfig, 'metrics.calculation.interval', 3600000),
          optimizationEnabled: this.getConfigValue(growthConfig, 'optimization.enabled', true),
          experimentationEnabled: this.getConfigValue(growthConfig, 'experimentation.enabled', true)
        },
        compliance: {
          gdprEnabled: this.getConfigValue(complianceConfig, 'gdpr.enabled', true),
          ccpaEnabled: this.getConfigValue(complianceConfig, 'ccpa.enabled', true),
          auditLogging: this.getConfigValue(complianceConfig, 'audit.logging', true)
        }
      };

      this.lastUpdate = Date.now();
      console.log('✅ Empire central configuration loaded');
    } catch (error) {
      console.error('Failed to load empire configuration:', error);
      
      // Fallback to default configuration
      this.config = {
        federation: {
          heartbeatInterval: 30000,
          timeoutThreshold: 60000,
          maxRetries: 3
        },
        analytics: {
          retentionDays: 90,
          batchSize: 1000,
          flushInterval: 10000
        },
        security: {
          rateLimitRequests: 1000,
          sessionTimeout: 3600000,
          encryptionEnabled: true
        },
        growth: {
          metricsInterval: 3600000,
          optimizationEnabled: true,
          experimentationEnabled: true
        },
        compliance: {
          gdprEnabled: true,
          ccpaEnabled: true,
          auditLogging: true
        }
      };
    }
  }

  private getConfigValue(configs: any[], key: string, defaultValue: any): any {
    const config = configs.find(c => c.configKey.includes(key));
    return config ? config.configValue : defaultValue;
  }

  async updateConfig(category: string, updates: Partial<any>): Promise<boolean> {
    try {
      for (const [key, value] of Object.entries(updates)) {
        await empireConfigManager.setConfig(
          `empire.${category}.${key}`,
          value,
          `Updated ${key} for ${category}`,
          category
        );
      }

      // Force config reload
      this.lastUpdate = 0;
      await this.loadConfig();
      
      return true;
    } catch (error) {
      console.error('Failed to update empire configuration:', error);
      return false;
    }
  }

  getSystemStatus(): {
    configLoaded: boolean;
    lastUpdate: number;
    categories: string[];
  } {
    return {
      configLoaded: this.config !== null,
      lastUpdate: this.lastUpdate,
      categories: ['federation', 'analytics', 'security', 'growth', 'compliance']
    };
  }
}

export const empireCentralConfig = EmpireCentralConfig.getInstance();
export { EmpireCentralConfig };