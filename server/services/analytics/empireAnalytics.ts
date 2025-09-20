/**
 * EMPIRE ANALYTICS SERVICE
 * Advanced analytics system for trillion-dollar empire
 */

import { db } from '../../db';
import { analyticsEvents } from '../../../shared/schema';
import { growthMetrics, intentGraph, analyticsRegistry } from '../../../shared/empireCoreTables';
import { sql, eq, and, gte, lte, desc, count } from 'drizzle-orm';

interface AnalyticsEvent {
  type: string;
  data: Record<string, any>;
  userId?: string;
  sessionId?: string;
  timestamp?: Date;
}

interface GrowthAnalysis {
  revenue: {
    current: number;
    previous: number;
    growth: number;
  };
  users: {
    total: number;
    active: number;
    growth: number;
  };
  engagement: {
    averageSessionTime: number;
    bounceRate: number;
    pagesPerSession: number;
  };
  conversion: {
    rate: number;
    funnel: Array<{ stage: string; count: number; rate: number }>;
  };
}

class EmpireAnalytics {
  private eventBuffer: AnalyticsEvent[] = [];
  private flushInterval = 10000; // 10 seconds
  private maxBufferSize = 1000;

  constructor() {
    // Initialize event buffer flushing
    setInterval(() => this.flushEventBuffer(), this.flushInterval);
    
    // Initialize analytics registry
    this.initializeAnalyticsRegistry();
  }

  /**
   * Track analytics event
   */
  async track(event: AnalyticsEvent): Promise<void> {
    // Add to buffer for batch processing
    this.eventBuffer.push({
      ...event,
      timestamp: event.timestamp || new Date()
    });

    // Flush buffer if it's full
    if (this.eventBuffer.length >= this.maxBufferSize) {
      await this.flushEventBuffer();
    }

    // Process intent detection for user actions
    if (event.userId || event.sessionId) {
      await this.processIntentDetection(event);
    }
  }

  /**
   * Flush event buffer to database
   */
  private async flushEventBuffer(): Promise<void> {
    if (this.eventBuffer.length === 0) return;

    try {
      const events = this.eventBuffer.splice(0, this.maxBufferSize);
      
      await db.insert(analyticsEvents).values(
        events.map(event => ({
          sessionId: event.sessionId,
          userId: event.userId,
          eventType: event.type,
          eventData: event.data,
          timestamp: event.timestamp,
          createdAt: new Date()
        }))
      );

      console.log(`✅ Flushed ${events.length} analytics events to database`);
    } catch (error) {
      console.error('Failed to flush analytics events:', error);
      // Re-add failed events to buffer for retry
      this.eventBuffer.unshift(...this.eventBuffer);
    }
  }

  /**
   * Process intent detection from user behavior
   */
  private async processIntentDetection(event: AnalyticsEvent): Promise<void> {
    try {
      let intent = 'unknown';
      let confidence = 0;
      const context = { ...event.data };

      // Simple intent detection based on event patterns
      switch (event.type) {
        case 'page_view':
          if (event.data.path?.includes('/pricing')) {
            intent = 'purchase_consideration';
            confidence = 0.7;
          } else if (event.data.path?.includes('/signup')) {
            intent = 'account_creation';
            confidence = 0.8;
          } else if (event.data.path?.includes('/dashboard')) {
            intent = 'product_usage';
            confidence = 0.9;
          }
          break;
          
        case 'button_click':
          if (event.data.element?.includes('cta') || event.data.element?.includes('buy')) {
            intent = 'purchase_intent';
            confidence = 0.9;
          }
          break;
          
        case 'form_submit':
          intent = 'lead_generation';
          confidence = 0.95;
          break;
          
        case 'search':
          intent = 'information_seeking';
          confidence = 0.6;
          break;
      }

      if (intent !== 'unknown') {
        await db.insert(intentGraph).values({
          userId: event.userId,
          sessionId: event.sessionId,
          intent,
          confidence,
          context,
          actions: [event.type],
          outcomes: {}
        });
      }
    } catch (error) {
      console.error('Failed to process intent detection:', error);
    }
  }

  /**
   * Initialize analytics event registry
   */
  private async initializeAnalyticsRegistry(): Promise<void> {
    const eventTypes = [
      {
        eventType: 'page_view',
        description: 'User viewed a page',
        schema: {
          path: 'string',
          title: 'string',
          referrer: 'string',
          loadTime: 'number'
        },
        category: 'navigation',
        priority: 1
      },
      {
        eventType: 'button_click',
        description: 'User clicked a button or CTA',
        schema: {
          element: 'string',
          text: 'string',
          position: 'object'
        },
        category: 'interaction',
        priority: 2
      },
      {
        eventType: 'form_submit',
        description: 'User submitted a form',
        schema: {
          formId: 'string',
          fields: 'object',
          success: 'boolean'
        },
        category: 'conversion',
        priority: 3
      },
      {
        eventType: 'purchase',
        description: 'User completed a purchase',
        schema: {
          orderId: 'string',
          amount: 'number',
          currency: 'string',
          items: 'array'
        },
        category: 'revenue',
        priority: 3
      },
      {
        eventType: 'search',
        description: 'User performed a search',
        schema: {
          query: 'string',
          results: 'number',
          filters: 'object'
        },
        category: 'engagement',
        priority: 1
      }
    ];

    try {
      for (const eventType of eventTypes) {
        await db.insert(analyticsRegistry)
          .values(eventType)
          .onConflictDoNothing();
      }
      
      console.log('✅ Analytics registry initialized');
    } catch (error) {
      console.error('Failed to initialize analytics registry:', error);
    }
  }

  /**
   * Generate growth analysis report
   */
  async generateGrowthAnalysis(
    startDate: Date,
    endDate: Date,
    compareWith?: { startDate: Date; endDate: Date }
  ): Promise<GrowthAnalysis> {
    try {
      // Calculate current period metrics
      const [currentRevenue, currentUsers, currentEngagement] = await Promise.all([
        this.calculateRevenue(startDate, endDate),
        this.calculateUserMetrics(startDate, endDate),
        this.calculateEngagementMetrics(startDate, endDate)
      ]);

      // Calculate previous period metrics for comparison
      let previousRevenue = 0;
      let previousUsers = 0;
      let userGrowth = 0;

      if (compareWith) {
        previousRevenue = await this.calculateRevenue(compareWith.startDate, compareWith.endDate);
        const prevUserMetrics = await this.calculateUserMetrics(compareWith.startDate, compareWith.endDate);
        previousUsers = prevUserMetrics.total;
        userGrowth = previousUsers > 0 ? ((currentUsers.total - previousUsers) / previousUsers) * 100 : 0;
      }

      const revenueGrowth = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0;

      // Calculate conversion funnel
      const conversionFunnel = await this.calculateConversionFunnel(startDate, endDate);

      return {
        revenue: {
          current: currentRevenue,
          previous: previousRevenue,
          growth: revenueGrowth
        },
        users: {
          total: currentUsers.total,
          active: currentUsers.active,
          growth: userGrowth
        },
        engagement: currentEngagement,
        conversion: {
          rate: conversionFunnel.length > 0 ? conversionFunnel[conversionFunnel.length - 1].rate : 0,
          funnel: conversionFunnel
        }
      };
    } catch (error) {
      console.error('Failed to generate growth analysis:', error);
      return {
        revenue: { current: 0, previous: 0, growth: 0 },
        users: { total: 0, active: 0, growth: 0 },
        engagement: { averageSessionTime: 0, bounceRate: 0, pagesPerSession: 0 },
        conversion: { rate: 0, funnel: [] }
      };
    }
  }

  /**
   * Calculate revenue metrics
   */
  private async calculateRevenue(startDate: Date, endDate: Date): Promise<number> {
    try {
      const revenue = await db
        .select({ total: sql<number>`sum(cast(event_data->>'amount' as numeric))` })
        .from(analyticsEvents)
        .where(and(
          eq(analyticsEvents.eventType, 'purchase'),
          gte(analyticsEvents.timestamp, startDate),
          lte(analyticsEvents.timestamp, endDate)
        ));

      return revenue[0]?.total || 0;
    } catch (error) {
      console.error('Failed to calculate revenue:', error);
      return 0;
    }
  }

  /**
   * Calculate user metrics
   */
  private async calculateUserMetrics(startDate: Date, endDate: Date): Promise<{ total: number; active: number }> {
    try {
      const [totalUsers, activeUsers] = await Promise.all([
        db
          .select({ count: sql<number>`count(distinct user_id)` })
          .from(analyticsEvents)
          .where(and(
            gte(analyticsEvents.timestamp, startDate),
            lte(analyticsEvents.timestamp, endDate)
          )),
        db
          .select({ count: sql<number>`count(distinct user_id)` })
          .from(analyticsEvents)
          .where(and(
            gte(analyticsEvents.timestamp, startDate),
            lte(analyticsEvents.timestamp, endDate),
            sql`event_data->>'engaged' = 'true'`
          ))
      ]);

      return {
        total: totalUsers[0]?.count || 0,
        active: activeUsers[0]?.count || 0
      };
    } catch (error) {
      console.error('Failed to calculate user metrics:', error);
      return { total: 0, active: 0 };
    }
  }

  /**
   * Calculate engagement metrics
   */
  private async calculateEngagementMetrics(startDate: Date, endDate: Date): Promise<{
    averageSessionTime: number;
    bounceRate: number;
    pagesPerSession: number;
  }> {
    try {
      // Simplified engagement calculation
      const sessionMetrics = await db
        .select({
          avgSessionTime: sql<number>`avg(cast(event_data->>'sessionTime' as numeric))`,
          avgPageViews: sql<number>`avg(cast(event_data->>'pageViews' as numeric))`,
          bounceRate: sql<number>`count(case when cast(event_data->>'pageViews' as numeric) = 1 then 1 end) * 100.0 / count(*)`
        })
        .from(analyticsEvents)
        .where(and(
          eq(analyticsEvents.eventType, 'session_end'),
          gte(analyticsEvents.timestamp, startDate),
          lte(analyticsEvents.timestamp, endDate)
        ));

      const metrics = sessionMetrics[0];
      return {
        averageSessionTime: metrics?.avgSessionTime || 0,
        bounceRate: metrics?.bounceRate || 0,
        pagesPerSession: metrics?.avgPageViews || 0
      };
    } catch (error) {
      console.error('Failed to calculate engagement metrics:', error);
      return { averageSessionTime: 0, bounceRate: 0, pagesPerSession: 0 };
    }
  }

  /**
   * Calculate conversion funnel
   */
  private async calculateConversionFunnel(startDate: Date, endDate: Date): Promise<Array<{
    stage: string;
    count: number;
    rate: number;
  }>> {
    try {
      const funnelStages = [
        { stage: 'page_view', name: 'Visitors' },
        { stage: 'button_click', name: 'Engaged' },
        { stage: 'form_submit', name: 'Leads' },
        { stage: 'purchase', name: 'Customers' }
      ];

      const funnel = [];
      let previousCount = 0;

      for (const [index, stage] of funnelStages.entries()) {
        const stageCount = await db
          .select({ count: sql<number>`count(distinct user_id)` })
          .from(analyticsEvents)
          .where(and(
            eq(analyticsEvents.eventType, stage.stage),
            gte(analyticsEvents.timestamp, startDate),
            lte(analyticsEvents.timestamp, endDate)
          ));

        const count = stageCount[0]?.count || 0;
        const rate = index === 0 ? 100 : previousCount > 0 ? (count / previousCount) * 100 : 0;

        funnel.push({
          stage: stage.name,
          count,
          rate
        });

        if (index === 0) previousCount = count;
      }

      return funnel;
    } catch (error) {
      console.error('Failed to calculate conversion funnel:', error);
      return [];
    }
  }

  /**
   * Get real-time analytics dashboard data
   */
  async getDashboardData(): Promise<{
    activeUsers: number;
    totalEvents: number;
    topEvents: Array<{ type: string; count: number }>;
    recentIntents: Array<{ intent: string; confidence: number; timestamp: Date }>;
  }> {
    try {
      const last24h = new Date();
      last24h.setHours(last24h.getHours() - 24);

      const [activeUsersResult, totalEventsResult, topEventsResult, recentIntentsResult] = await Promise.all([
        db
          .select({ count: sql<number>`count(distinct user_id)` })
          .from(analyticsEvents)
          .where(gte(analyticsEvents.timestamp, last24h)),
        
        db
          .select({ count: sql<number>`count(*)` })
          .from(analyticsEvents)
          .where(gte(analyticsEvents.timestamp, last24h)),
        
        db
          .select({
            type: analyticsEvents.eventType,
            count: sql<number>`count(*)`
          })
          .from(analyticsEvents)
          .where(gte(analyticsEvents.timestamp, last24h))
          .groupBy(analyticsEvents.eventType)
          .orderBy(desc(sql`count(*)`))
          .limit(10),
        
        db
          .select({
            intent: intentGraph.intent,
            confidence: intentGraph.confidence,
            timestamp: intentGraph.timestamp
          })
          .from(intentGraph)
          .where(gte(intentGraph.timestamp, last24h))
          .orderBy(desc(intentGraph.timestamp))
          .limit(10)
      ]);

      return {
        activeUsers: activeUsersResult[0]?.count || 0,
        totalEvents: totalEventsResult[0]?.count || 0,
        topEvents: topEventsResult.map(e => ({ type: e.type, count: e.count })),
        recentIntents: recentIntentsResult.map(i => ({
          intent: i.intent,
          confidence: i.confidence,
          timestamp: i.timestamp
        }))
      };
    } catch (error) {
      console.error('Failed to get dashboard data:', error);
      return {
        activeUsers: 0,
        totalEvents: 0,
        topEvents: [],
        recentIntents: []
      };
    }
  }
}

export const empireAnalytics = new EmpireAnalytics();
export { EmpireAnalytics };