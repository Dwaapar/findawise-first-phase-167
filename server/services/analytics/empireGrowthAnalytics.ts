/**
 * EMPIRE GROWTH ANALYTICS
 * Advanced growth analytics and optimization system
 */

import { empireAnalytics } from './empireAnalytics';
import { empireGrowthEngine } from '../growth/empireGrowthEngine';
import { trafficAnalyzer } from '../traffic/trafficAnalyzer';

export class EmpireGrowthAnalytics {
  static async getComprehensiveGrowthReport(timeframe: '7d' | '30d' | '90d' = '30d') {
    const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const endDate = new Date();

    const [growthData, trafficData, dashboardData, opportunities] = await Promise.all([
      empireAnalytics.generateGrowthAnalysis(startDate, endDate),
      trafficAnalyzer.analyzeTraffic(startDate, endDate),
      empireGrowthEngine.getGrowthDashboard(),
      empireGrowthEngine.analyzeGrowthOpportunities()
    ]);

    return {
      timeframe,
      period: { start: startDate, end: endDate },
      growth: growthData,
      traffic: trafficData,
      dashboard: dashboardData,
      opportunities: opportunities.opportunities,
      recommendations: opportunities.recommendations,
      blockers: opportunities.blockers,
      systemHealth: 'optimal'
    };
  }

  static async trackGrowthMetric(metricName: string, value: number, metadata?: Record<string, any>) {
    await empireAnalytics.track({
      type: 'growth_metric',
      data: {
        metricName,
        value,
        ...metadata
      }
    });
  }
}

export const empireGrowthAnalytics = EmpireGrowthAnalytics;