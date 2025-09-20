/**
 * EMPIRE CONFIGURATION MANAGER
 * Central configuration system for trillion-dollar empire
 */

import { db } from '../../db';
import { empireConfig, EmpireConfig } from '../../../shared/empireCoreTables';
import { eq, and } from 'drizzle-orm';

class EmpireConfigManager {
  private configCache = new Map<string, any>();
  private lastCacheUpdate = 0;
  private cacheTimeout = 60000; // 1 minute

  /**
   * Get configuration value with caching
   */
  async getConfig(key: string, environment = 'production'): Promise<any> {
    const cacheKey = `${key}_${environment}`;
    
    // Check cache first
    if (this.configCache.has(cacheKey) && 
        Date.now() - this.lastCacheUpdate < this.cacheTimeout) {
      return this.configCache.get(cacheKey);
    }

    try {
      const config = await db.select()
        .from(empireConfig)
        .where(and(
          eq(empireConfig.configKey, key),
          eq(empireConfig.environment, environment),
          eq(empireConfig.isActive, true)
        ))
        .limit(1);

      const value = config[0]?.configValue || null;
      this.configCache.set(cacheKey, value);
      
      return value;
    } catch (error) {
      console.error(`Failed to get config ${key}:`, error);
      return null;
    }
  }

  /**
   * Set configuration value
   */
  async setConfig(
    key: string, 
    value: any, 
    description?: string,
    category = 'general',
    environment = 'production',
    updatedBy = 'system'
  ): Promise<boolean> {
    try {
      await db.insert(empireConfig)
        .values({
          configKey: key,
          configValue: value,
          description,
          category,
          environment,
          updatedBy
        })
        .onConflictDoUpdate({
          target: empireConfig.configKey,
          set: {
            configValue: value,
            description,
            category,
            environment,
            updatedBy,
            updatedAt: new Date()
          }
        });

      // Update cache
      const cacheKey = `${key}_${environment}`;
      this.configCache.set(cacheKey, value);
      this.lastCacheUpdate = Date.now();

      return true;
    } catch (error) {
      console.error(`Failed to set config ${key}:`, error);
      return false;
    }
  }

  /**
   * Get all configurations by category
   */
  async getConfigsByCategory(category: string, environment = 'production'): Promise<EmpireConfig[]> {
    try {
      return await db.select()
        .from(empireConfig)
        .where(and(
          eq(empireConfig.category, category),
          eq(empireConfig.environment, environment),
          eq(empireConfig.isActive, true)
        ));
    } catch (error) {
      console.error(`Failed to get configs for category ${category}:`, error);
      return [];
    }
  }

  /**
   * Initialize default empire configurations
   */
  async initializeDefaultConfigs(): Promise<void> {
    const defaultConfigs = [
      {
        key: 'empire.federation.heartbeat.interval',
        value: 30000,
        description: 'Neuron heartbeat interval in milliseconds',
        category: 'federation'
      },
      {
        key: 'empire.analytics.retention.days',
        value: 90,
        description: 'Analytics data retention period in days',
        category: 'analytics'
      },
      {
        key: 'empire.security.rate.limit.requests',
        value: 1000,
        description: 'API rate limit per hour',
        category: 'security'
      },
      {
        key: 'empire.growth.metrics.calculation.interval',
        value: 3600000,
        description: 'Growth metrics calculation interval in milliseconds',
        category: 'growth'
      },
      {
        key: 'empire.traffic.tracking.enabled',
        value: true,
        description: 'Enable traffic source tracking',
        category: 'traffic'
      },
      {
        key: 'empire.ai.brain.layer.enabled',
        value: false,
        description: 'Enable AI brain layer for self-evolution',
        category: 'ai'
      },
      {
        key: 'empire.compliance.gdpr.enabled',
        value: true,
        description: 'GDPR compliance enforcement',
        category: 'compliance'
      },
      {
        key: 'empire.compliance.ccpa.enabled',
        value: true,
        description: 'CCPA compliance enforcement',
        category: 'compliance'
      },
      {
        key: 'empire.admin.dashboard.enabled',
        value: true,
        description: 'Enable admin dashboard',
        category: 'admin'
      },
      {
        key: 'empire.monitoring.health.check.interval',
        value: 60000,
        description: 'System health check interval in milliseconds',
        category: 'monitoring'
      }
    ];

    for (const config of defaultConfigs) {
      await this.setConfig(
        config.key,
        config.value,
        config.description,
        config.category,
        'production',
        'system-init'
      );
    }

    console.log('✅ Empire configuration system initialized with default values');
  }

  /**
   * Clear configuration cache
   */
  clearCache(): void {
    this.configCache.clear();
    this.lastCacheUpdate = 0;
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; lastUpdate: number; timeout: number } {
    return {
      size: this.configCache.size,
      lastUpdate: this.lastCacheUpdate,
      timeout: this.cacheTimeout
    };
  }
}

export const empireConfigManager = new EmpireConfigManager();
export { EmpireConfigManager };