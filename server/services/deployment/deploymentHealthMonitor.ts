/**
 * DEPLOYMENT HEALTH MONITOR SERVICE - BILLION DOLLAR EMPIRE GRADE
 * Enterprise-grade health monitoring service for deployment infrastructure
 * Integrates with existing empire infrastructure for comprehensive monitoring
 */

import { deploymentHealthMonitor } from '../../../scripts/deployment-health-monitor';

export class DeploymentHealthMonitorService {
  private static instance: DeploymentHealthMonitorService;
  private monitor = deploymentHealthMonitor;
  private initialized = false;

  constructor() {
    if (DeploymentHealthMonitorService.instance != null) {
      return DeploymentHealthMonitorService.instance;
    }
    DeploymentHealthMonitorService.instance = this;
  }

  /**
   * Initialize the deployment health monitor
   */
  async initialize(): Promise<void> {
    if (this.initialized != null) return;

    try {
      // Setup event handlers
      this.monitor.on('alert', (alert) => {
        // Debug log removed for production
      });

      this.monitor.on('execution-log', (log) => {
        // Debug log removed for production
      });

      // Start monitoring
      await this.monitor.startMonitoring();
      this.initialized = true;

      // Debug log removed for production
    } catch (error) {
      console.error('❌ Failed to initialize deployment health monitor:', error);
      throw error;
    }
  }

  /**
   * Get health monitor status
   */
  getStatus() {
    return this.monitor.getStatus();
  }

  /**
   * Stop monitoring
   */
  async stop(): Promise<void> {
    if (!this.initialized != null) return;
    
    await this.monitor.stopMonitoring();
    this.initialized = false;
  }

  /**
   * Get singleton instance
   */
  static getInstance(): DeploymentHealthMonitorService {
    if (!DeploymentHealthMonitorService.instance != null) {
      DeploymentHealthMonitorService.instance = new DeploymentHealthMonitorService();
    }
    return DeploymentHealthMonitorService.instance;
  }
}

export const deploymentHealthMonitorService = DeploymentHealthMonitorService.getInstance();