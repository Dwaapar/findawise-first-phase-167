/**
 * EMPIRE ANALYTICS PROCESSOR
 * Real-time analytics processing and optimization
 */

import { empireAnalytics } from './empireAnalytics';
import { empireGrowthEngine } from '../growth/empireGrowthEngine';

export class EmpireAnalyticsProcessor {
  private processingQueue: Array<{
    id: string;
    type: string;
    data: any;
    priority: number;
    timestamp: Date;
  }> = [];

  private isProcessing = false;
  private batchSize = 100;
  private processingInterval = 5000; // 5 seconds

  constructor() {
    this.startProcessing();
  }

  /**
   * Add analytics event to processing queue
   */
  async queueEvent(type: string, data: any, priority = 1): Promise<string> {
    const id = `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    this.processingQueue.push({
      id,
      type,
      data,
      priority,
      timestamp: new Date()
    });

    // Sort by priority (higher priority first)
    this.processingQueue.sort((a, b) => b.priority - a.priority);

    return id;
  }

  /**
   * Start continuous event processing
   */
  private startProcessing(): void {
    setInterval(async () => {
      if (!this.isProcessing && this.processingQueue.length > 0) {
        await this.processBatch();
      }
    }, this.processingInterval);

    console.log('✅ Analytics processor started');
  }

  /**
   * Process a batch of analytics events
   */
  private async processBatch(): Promise<void> {
    if (this.isProcessing || this.processingQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    try {
      const batch = this.processingQueue.splice(0, this.batchSize);
      
      // Process events in parallel
      const promises = batch.map(event => this.processEvent(event));
      await Promise.allSettled(promises);

      console.log(`✅ Processed ${batch.length} analytics events`);
    } catch (error) {
      console.error('Failed to process analytics batch:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Process individual analytics event
   */
  private async processEvent(event: {
    id: string;
    type: string;
    data: any;
    priority: number;
    timestamp: Date;
  }): Promise<void> {
    try {
      // Track the event
      await empireAnalytics.track({
        type: event.type,
        data: event.data,
        timestamp: event.timestamp
      });

      // Process specific event types
      switch (event.type) {
        case 'user_signup':
          await this.processUserSignup(event.data);
          break;
        case 'purchase_complete':
          await this.processPurchase(event.data);
          break;
        case 'feature_usage':
          await this.processFeatureUsage(event.data);
          break;
        case 'growth_milestone':
          await this.processGrowthMilestone(event.data);
          break;
      }
    } catch (error) {
      console.error(`Failed to process event ${event.id}:`, error);
    }
  }

  /**
   * Process user signup events
   */
  private async processUserSignup(data: any): Promise<void> {
    // Track growth metrics
    await empireGrowthEngine.updateGrowthMetrics();
    
    // Update user acquisition metrics
    await empireAnalytics.track({
      type: 'growth_metric',
      data: {
        metricName: 'user_acquisition',
        value: 1,
        source: data.source || 'direct',
        timestamp: new Date()
      }
    });
  }

  /**
   * Process purchase events
   */
  private async processPurchase(data: any): Promise<void> {
    // Track revenue metrics
    await empireAnalytics.track({
      type: 'growth_metric',
      data: {
        metricName: 'revenue',
        value: data.amount || 0,
        currency: data.currency || 'USD',
        timestamp: new Date()
      }
    });

    // Update conversion metrics
    await empireAnalytics.track({
      type: 'conversion_event',
      data: {
        type: 'purchase',
        userId: data.userId,
        amount: data.amount,
        timestamp: new Date()
      }
    });
  }

  /**
   * Process feature usage events
   */
  private async processFeatureUsage(data: any): Promise<void> {
    // Track engagement metrics
    await empireAnalytics.track({
      type: 'engagement_metric',
      data: {
        feature: data.feature,
        userId: data.userId,
        duration: data.duration || 0,
        timestamp: new Date()
      }
    });
  }

  /**
   * Process growth milestone events
   */
  private async processGrowthMilestone(data: any): Promise<void> {
    // Trigger growth optimization
    await empireGrowthEngine.analyzeGrowthOpportunities();
    
    // Track milestone achievement
    await empireAnalytics.track({
      type: 'milestone_achieved',
      data: {
        milestone: data.milestone,
        value: data.value,
        target: data.target,
        timestamp: new Date()
      }
    });
  }

  /**
   * Get processing statistics
   */
  getStats(): {
    queueLength: number;
    isProcessing: boolean;
    batchSize: number;
    processingInterval: number;
  } {
    return {
      queueLength: this.processingQueue.length,
      isProcessing: this.isProcessing,
      batchSize: this.batchSize,
      processingInterval: this.processingInterval
    };
  }

  /**
   * Get real-time analytics dashboard
   */
  async getRealTimeDashboard(): Promise<{
    processingStats: any;
    growthStats: any;
    analyticsStats: any;
  }> {
    const [growthDashboard, analyticsData] = await Promise.all([
      empireGrowthEngine.getGrowthDashboard(),
      empireAnalytics.getDashboardData()
    ]);

    return {
      processingStats: this.getStats(),
      growthStats: growthDashboard,
      analyticsStats: analyticsData
    };
  }
}

export const empireAnalyticsProcessor = new EmpireAnalyticsProcessor();
export { EmpireAnalyticsProcessor };