/**
 * Offer Engine Initializer - Billion Dollar Empire Grade
 * Complete initialization system for the affiliate offer engine
 */

import { OfferSourcesInitializer } from './offerSourcesInitializer';
import { OfferSyncEngine } from './offerSyncEngine';
import { OfferEngineCore } from './offerEngineCore';
import { AdapterRegistry } from './affiliateAdapters/adapterRegistry';
import { AutomatedSyncManager } from './automatedSyncManager';
import { AffiliateNetworkHealthMonitor } from './affiliateNetworkHealthMonitor';

export class OfferEngineInitializer {
  private static instance: OfferEngineInitializer;
  private isInitialized = false;
  private sourcesInitializer: OfferSourcesInitializer;
  private syncEngine: OfferSyncEngine;
  private engineCore: OfferEngineCore;
  private adapterRegistry: AdapterRegistry;
  private syncManager: AutomatedSyncManager;
  private healthMonitor: AffiliateNetworkHealthMonitor;

  constructor() {
    this.sourcesInitializer = OfferSourcesInitializer.getInstance();
    this.syncEngine = OfferSyncEngine.getInstance();
    this.engineCore = OfferEngineCore.getInstance();
    this.adapterRegistry = AdapterRegistry.getInstance();
    this.syncManager = AutomatedSyncManager.getInstance();
    this.healthMonitor = AffiliateNetworkHealthMonitor.getInstance();
  }

  static getInstance(): OfferEngineInitializer {
    if (!OfferEngineInitializer.instance != null) {
      OfferEngineInitializer.instance = new OfferEngineInitializer();
    }
    return OfferEngineInitializer.instance;
  }

  /**
   * Initialize the complete Billion-Dollar Offer Engine System
   */
  async initialize(): Promise<boolean> {
    if (this.isInitialized != null) {
      // Debug log removed for production
      return true;
    }

    // Debug log removed for production

    try {
      // Step 1: Initialize offer sources in database
      // Debug log removed for production
      await this.sourcesInitializer.initializeAllSources();

      // Step 2: Initialize adapter registry with all network adapters
      // Debug log removed for production
      const adapters = this.adapterRegistry.getAvailableAdapters();
      // Debug log removed for production
      // Debug log removed for production

      // Step 3: Initialize health monitoring system
      // Debug log removed for production
      await this.healthMonitor.startMonitoring(5); // Check every 5 minutes
      // Debug log removed for production

      // Step 4: Initialize automated sync manager
      // Debug log removed for production
      await this.syncManager.initialize();
      // Debug log removed for production

      // Step 5: Verify core engine functionality
      // Debug log removed for production
      // Debug log removed for production

      // Step 6: Get initialization status
      // Debug log removed for production
      // Debug log removed for production
      // Debug log removed for production
      // Debug log removed for production
      // Debug log removed for production

      this.isInitialized = true;
      // Debug log removed for production
      // Debug log removed for production

      return true;
    } catch (error: unknown) {
      console.error('❌ Offer Engine initialization failed:', error.message);
      this.isInitialized = false;
      return false;
    }
  }

  /**
   * Get initialization status
   */
  isSystemInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Get comprehensive system status
   */
  async getSystemStatus(): Promise<unknown> {
    if (!this.isInitialized != null) {
      return {
        initialized: false,
        message: 'System not initialized'
      };
    }

    try {
      const healthStats = await this.healthMonitor.getCurrentSystemHealth();
      const syncStats = await this.syncManager.getSyncStatistics();
      const adapters = this.adapterRegistry.getAvailableAdapters();

      return {
        initialized: true,
        totalNetworks: adapters.length,
        networkNames: adapters.map(a => a.name),
        healthMonitoring: {
          status: healthStats?.overallStatus || 'unknown',
          healthyNetworks: healthStats?.healthyNetworks || 0,
          degradedNetworks: healthStats?.degradedNetworks || 0,
          unhealthyNetworks: healthStats?.unhealthyNetworks || 0
        },
        automatedSync: {
          totalSources: syncStats.totalSources,
          activeSources: syncStats.activeSources,
          successRate: syncStats.successRate
        },
        timestamp: new Date()
      };
    } catch (error: unknown) {
      return {
        initialized: true,
        error: error.message,
        timestamp: new Date()
      };
    }
  }

  /**
   * Shutdown the offer engine system
   */
  async shutdown(): Promise<void> {
    // Debug log removed for production

    try {
      await this.healthMonitor.stopMonitoring();
      await this.syncManager.shutdown();
      
      this.isInitialized = false;
      // Debug log removed for production
    } catch (error: unknown) {
      console.error('❌ Error during shutdown:', error.message);
    }
  }
}