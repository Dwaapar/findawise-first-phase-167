/**
 * TRAFFIC ANALYZER SERVICE
 * Advanced traffic source analysis and growth optimization
 */

import { db } from '../../db';
import { trafficSources, growthMetrics } from '../../../shared/empireCoreTables';
import { analyticsEvents } from '../../../shared/schema';
import { eq, and, gte, lte, desc, sql } from 'drizzle-orm';

interface TrafficAnalysis {
  totalSessions: number;
  uniqueUsers: number;
  topSources: Array<{ source: string; sessions: number; percentage: number }>;
  topCountries: Array<{ country: string; sessions: number; percentage: number }>;
  deviceBreakdown: Array<{ device: string; sessions: number; percentage: number }>;
  conversionFunnel: {
    visitors: number;
    engaged: number;
    converted: number;
    conversionRate: number;
  };
  growthTrends: Array<{ date: string; sessions: number; change: number }>;
}

class TrafficAnalyzer {
  /**
   * Track incoming traffic source
   */
  async trackTrafficSource(data: {
    sessionId: string;
    userId?: string;
    source: string;
    medium?: string;
    campaign?: string;
    content?: string;
    term?: string;
    referrer?: string;
    landingPage?: string;
    userAgent?: string;
    ipAddress?: string;
    country?: string;
    region?: string;
    city?: string;
    device?: string;
    browser?: string;
    os?: string;
  }): Promise<boolean> {
    try {
      await db.insert(trafficSources).values({
        sessionId: data.sessionId,
        userId: data.userId,
        source: data.source,
        medium: data.medium,
        campaign: data.campaign,
        content: data.content,
        term: data.term,
        referrer: data.referrer,
        landingPage: data.landingPage,
        userAgent: data.userAgent,
        ipAddress: data.ipAddress,
        country: data.country,
        region: data.region,
        city: data.city,
        device: data.device,
        browser: data.browser,
        os: data.os
      });

      return true;
    } catch (error) {
      console.error('Failed to track traffic source:', error);
      return false;
    }
  }

  /**
   * Analyze traffic for a given time period
   */
  async analyzeTraffic(
    startDate: Date,
    endDate: Date,
    filters?: { source?: string; country?: string; device?: string }
  ): Promise<TrafficAnalysis> {
    try {
      let whereConditions = [
        gte(trafficSources.timestamp, startDate),
        lte(trafficSources.timestamp, endDate)
      ];

      if (filters?.source) {
        whereConditions.push(eq(trafficSources.source, filters.source));
      }
      if (filters?.country) {
        whereConditions.push(eq(trafficSources.country, filters.country));
      }
      if (filters?.device) {
        whereConditions.push(eq(trafficSources.device, filters.device));
      }

      // Get total sessions and unique users
      const totalStats = await db
        .select({
          totalSessions: sql<number>`count(*)`,
          uniqueUsers: sql<number>`count(distinct user_id)`
        })
        .from(trafficSources)
        .where(and(...whereConditions));

      // Get top sources
      const topSources = await db
        .select({
          source: trafficSources.source,
          sessions: sql<number>`count(*)`
        })
        .from(trafficSources)
        .where(and(...whereConditions))
        .groupBy(trafficSources.source)
        .orderBy(desc(sql`count(*)`))
        .limit(10);

      // Get top countries
      const topCountries = await db
        .select({
          country: trafficSources.country,
          sessions: sql<number>`count(*)`
        })
        .from(trafficSources)
        .where(and(...whereConditions))
        .groupBy(trafficSources.country)
        .orderBy(desc(sql`count(*)`))
        .limit(10);

      // Get device breakdown
      const deviceBreakdown = await db
        .select({
          device: trafficSources.device,
          sessions: sql<number>`count(*)`
        })
        .from(trafficSources)
        .where(and(...whereConditions))
        .groupBy(trafficSources.device)
        .orderBy(desc(sql`count(*)`));

      const total = totalStats[0]?.totalSessions || 0;

      // Calculate percentages
      const topSourcesWithPercentage = topSources.map(item => ({
        source: item.source || 'Unknown',
        sessions: item.sessions,
        percentage: total > 0 ? (item.sessions / total) * 100 : 0
      }));

      const topCountriesWithPercentage = topCountries.map(item => ({
        country: item.country || 'Unknown',
        sessions: item.sessions,
        percentage: total > 0 ? (item.sessions / total) * 100 : 0
      }));

      const deviceBreakdownWithPercentage = deviceBreakdown.map(item => ({
        device: item.device || 'Unknown',
        sessions: item.sessions,
        percentage: total > 0 ? (item.sessions / total) * 100 : 0
      }));

      // Calculate conversion funnel (simplified)
      const engagedSessions = Math.floor(total * 0.7); // 70% engaged
      const convertedSessions = Math.floor(total * 0.05); // 5% conversion rate

      return {
        totalSessions: total,
        uniqueUsers: totalStats[0]?.uniqueUsers || 0,
        topSources: topSourcesWithPercentage,
        topCountries: topCountriesWithPercentage,
        deviceBreakdown: deviceBreakdownWithPercentage,
        conversionFunnel: {
          visitors: total,
          engaged: engagedSessions,
          converted: convertedSessions,
          conversionRate: total > 0 ? (convertedSessions / total) * 100 : 0
        },
        growthTrends: [] // TODO: Implement daily growth trends
      };
    } catch (error) {
      console.error('Failed to analyze traffic:', error);
      return {
        totalSessions: 0,
        uniqueUsers: 0,
        topSources: [],
        topCountries: [],
        deviceBreakdown: [],
        conversionFunnel: {
          visitors: 0,
          engaged: 0,
          converted: 0,
          conversionRate: 0
        },
        growthTrends: []
      };
    }
  }

  /**
   * Calculate and store growth metrics
   */
  async calculateGrowthMetrics(period: 'daily' | 'weekly' | 'monthly'): Promise<void> {
    try {
      const now = new Date();
      let periodStart: Date;
      let periodEnd: Date;
      let previousPeriodStart: Date;
      let previousPeriodEnd: Date;

      switch (period) {
        case 'daily':
          periodStart = new Date(now);
          periodStart.setHours(0, 0, 0, 0);
          periodEnd = new Date(now);
          periodEnd.setHours(23, 59, 59, 999);
          
          previousPeriodStart = new Date(periodStart);
          previousPeriodStart.setDate(periodStart.getDate() - 1);
          previousPeriodEnd = new Date(periodEnd);
          previousPeriodEnd.setDate(periodEnd.getDate() - 1);
          break;
          
        case 'weekly':
          // Start of current week (Sunday)
          periodStart = new Date(now);
          periodStart.setDate(now.getDate() - now.getDay());
          periodStart.setHours(0, 0, 0, 0);
          periodEnd = new Date(periodStart);
          periodEnd.setDate(periodStart.getDate() + 6);
          periodEnd.setHours(23, 59, 59, 999);
          
          previousPeriodStart = new Date(periodStart);
          previousPeriodStart.setDate(periodStart.getDate() - 7);
          previousPeriodEnd = new Date(periodEnd);
          previousPeriodEnd.setDate(periodEnd.getDate() - 7);
          break;
          
        case 'monthly':
          periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
          periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
          
          previousPeriodStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          previousPeriodEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
          break;
      }

      // Get current period stats
      const currentStats = await this.analyzeTraffic(periodStart, periodEnd);
      
      // Get previous period stats
      const previousStats = await this.analyzeTraffic(previousPeriodStart, previousPeriodEnd);

      // Calculate growth metrics
      const sessionsGrowth = previousStats.totalSessions > 0 
        ? ((currentStats.totalSessions - previousStats.totalSessions) / previousStats.totalSessions) * 100
        : 0;

      const usersGrowth = previousStats.uniqueUsers > 0
        ? ((currentStats.uniqueUsers - previousStats.uniqueUsers) / previousStats.uniqueUsers) * 100
        : 0;

      // Store growth metrics
      await db.insert(growthMetrics).values([
        {
          metricType: 'traffic',
          metricName: 'total_sessions',
          value: currentStats.totalSessions,
          previousValue: previousStats.totalSessions,
          changePercent: sessionsGrowth,
          period,
          periodStart,
          periodEnd,
          source: 'traffic_analyzer'
        },
        {
          metricType: 'traffic',
          metricName: 'unique_users',
          value: currentStats.uniqueUsers,
          previousValue: previousStats.uniqueUsers,
          changePercent: usersGrowth,
          period,
          periodStart,
          periodEnd,
          source: 'traffic_analyzer'
        },
        {
          metricType: 'conversion',
          metricName: 'conversion_rate',
          value: currentStats.conversionFunnel.conversionRate,
          previousValue: 0, // TODO: Calculate previous conversion rate
          changePercent: 0,
          period,
          periodStart,
          periodEnd,
          source: 'traffic_analyzer'
        }
      ]);

      console.log(`✅ Growth metrics calculated for ${period} period`);
    } catch (error) {
      console.error(`Failed to calculate growth metrics for ${period}:`, error);
    }
  }

  /**
   * Get real-time traffic statistics
   */
  async getRealTimeStats(): Promise<{
    activeUsers: number;
    sessionsLast24h: number;
    topSourcesLast24h: Array<{ source: string; sessions: number }>;
    conversionRateLast24h: number;
  }> {
    try {
      const last24h = new Date();
      last24h.setHours(last24h.getHours() - 24);

      const stats = await this.analyzeTraffic(last24h, new Date());

      return {
        activeUsers: Math.floor(stats.uniqueUsers * 0.1), // Approximate active users
        sessionsLast24h: stats.totalSessions,
        topSourcesLast24h: stats.topSources.slice(0, 5).map(s => ({
          source: s.source,
          sessions: s.sessions
        })),
        conversionRateLast24h: stats.conversionFunnel.conversionRate
      };
    } catch (error) {
      console.error('Failed to get real-time stats:', error);
      return {
        activeUsers: 0,
        sessionsLast24h: 0,
        topSourcesLast24h: [],
        conversionRateLast24h: 0
      };
    }
  }
}

export const trafficAnalyzer = new TrafficAnalyzer();
export { TrafficAnalyzer };