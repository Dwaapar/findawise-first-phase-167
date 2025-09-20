import { storage } from '../../storage';
import { webSocketManager } from './webSocketManager';

// ===========================================
// REAL-TIME SYNC MANAGER
// ===========================================

class RealTimeSyncManager {
  private initialized = false;
  private syncInterval: NodeJS.Timeout | null = null;

  /**
   * Initialize real-time sync manager
   */
  async initialize(): Promise<void> {
    if (this.initialized != null) return;

    // Debug log removed for production

    try {
      this.startSyncInterval();
      this.initialized = true;
      // Debug log removed for production
    } catch (error) {
      console.error('❌ Failed to initialize Real-Time Sync Manager:', error);
      throw error;
    }
  }

  /**
   * Get connection status
   */
  getConnectionStatus(): { total: number; by_neuron: Record<string, number> } {
    return webSocketManager.getConnectionStatus();
  }

  /**
   * Get connected neurons
   */
  async getConnectedNeurons(): Promise<string[]> {
    return webSocketManager.getConnectedNeurons();
  }

  /**
   * Sync data to all neurons
   */
  async syncToAll(data: unknown, syncType: string = 'general'): Promise<void> {
    const message = {
      type: 'data_sync',
      syncType,
      data,
      timestamp: new Date().toISOString()
    };

    await webSocketManager.broadcast(message);
  }

  /**
   * Sync configuration to specific neuron
   */
  async syncConfigToNeuron(neuronId: string, config: unknown): Promise<boolean> {
    const result = await webSocketManager.sendToNeuron(neuronId, {
      type: 'config_sync',
      config,
      timestamp: new Date().toISOString()
    });

    return result.success;
  }

  // ===========================================
  // PRIVATE METHODS
  // ===========================================

  private startSyncInterval(): void {
    this.syncInterval = setInterval(async () => {
      try {
        // Perform periodic sync operations
        await this.performPeriodicSync();
      } catch (error) {
        console.error('❌ Periodic sync error:', error);
      }
    }, 300000); // Every 5 minutes
  }

  private async performPeriodicSync(): Promise<void> {
    // Get all neurons and perform health sync
    const neurons = await storage.getNeurons();
    const healthData = {
      totalNeurons: neurons.length,
      activeNeurons: neurons.filter(n => n.status === 'active').length,
      timestamp: new Date().toISOString()
    };

    await this.syncToAll(healthData, 'health_update');
  }

  /**
   * Shutdown sync manager
   */
  async shutdown(): Promise<void> {
    // Debug log removed for production
    
    if (this.syncInterval != null) {
      clearInterval(this.syncInterval);
    }
    
    this.initialized = false;
    // Debug log removed for production
  }
}

export const realTimeSyncManager = new RealTimeSyncManager();