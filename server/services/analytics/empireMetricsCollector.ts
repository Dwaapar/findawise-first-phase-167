/**
 * EMPIRE METRICS COLLECTOR
 * Real-time metrics collection and aggregation system
 */

import { empireAnalytics } from './empireAnalytics';
import { trafficAnalyzer } from '../traffic/trafficAnalyzer';
import { empireGrowthEngine } from '../growth/empireGrowthEngine';

interface MetricPoint {
  timestamp: Date;
  metric: string;
  value: number;
  tags: Record<string, string>;
}

interface AggregatedMetric {
  metric: string;
  period: string;
  value: number;
  min: number;
  max: number;
  avg: number;
  count: number;
  percentiles: Record<string, number>;
}

export class EmpireMetricsCollector {
  private metricsBuffer: MetricPoint[] = [];
  private aggregatedMetrics: Map<string, AggregatedMetric> = new Map();
  private collectionInterval = 60000; // 1 minute
  private bufferFlushSize = 1000;

  constructor() {
    this.startMetricsCollection();
    this.startAggregation();
  }

  /**
   * Start metrics collection
   */
  private startMetricsCollection(): void {
    // Collect system metrics every minute
    setInterval(async () => {
      await this.collectSystemMetrics();
    }, this.collectionInterval);

    // Collect business metrics every 5 minutes
    setInterval(async () => {
      await this.collectBusinessMetrics();
    }, this.collectionInterval * 5);

    // Flush metrics buffer periodically
    setInterval(async () => {
      await this.flushMetricsBuffer();
    }, this.collectionInterval / 2);

    console.log('✅ Metrics collection started');
  }

  /**
   * Start metrics aggregation
   */
  private startAggregation(): void {
    // Aggregate metrics every 5 minutes
    setInterval(async () => {
      await this.aggregateMetrics();
    }, this.collectionInterval * 5);

    console.log('✅ Metrics aggregation started');
  }

  /**
   * Collect system metrics
   */
  private async collectSystemMetrics(): Promise<void> {
    try {
      const now = new Date();
      
      // Memory usage
      const memUsage = process.memoryUsage();
      this.recordMetric('system.memory.used', memUsage.heapUsed, { type: 'heap' }, now);
      this.recordMetric('system.memory.total', memUsage.heapTotal, { type: 'heap' }, now);
      
      // CPU usage (simplified)
      const cpuUsage = process.cpuUsage();
      this.recordMetric('system.cpu.user', cpuUsage.user, { type: 'user' }, now);
      this.recordMetric('system.cpu.system', cpuUsage.system, { type: 'system' }, now);
      
      // Uptime
      this.recordMetric('system.uptime', process.uptime(), { unit: 'seconds' }, now);
      
      // Event loop lag (approximation)
      const eventLoopStart = Date.now();
      setImmediate(() => {
        const lag = Date.now() - eventLoopStart;
        this.recordMetric('system.event_loop.lag', lag, { unit: 'ms' }, now);
      });

    } catch (error) {
      console.error('Failed to collect system metrics:', error);
    }
  }

  /**
   * Collect business metrics
   */
  private async collectBusinessMetrics(): Promise<void> {
    try {
      const now = new Date();
      
      // Get analytics data
      const analyticsData = await empireAnalytics.getDashboardData();
      
      this.recordMetric('business.users.active', analyticsData.activeUsers, { period: 'current' }, now);
      this.recordMetric('business.events.total', analyticsData.totalEvents, { period: 'current' }, now);
      
      // Get traffic data
      const trafficStats = await trafficAnalyzer.getRealTimeStats();
      
      this.recordMetric('business.sessions.active', trafficStats.activeUsers, { period: 'current' }, now);
      this.recordMetric('business.sessions.total', trafficStats.sessionsLast24h, { period: '24h' }, now);
      this.recordMetric('business.conversion.rate', trafficStats.conversionRateLast24h, { period: '24h' }, now);
      
      // Get growth metrics
      const growthData = await empireGrowthEngine.getGrowthDashboard();
      
      this.recordMetric('business.revenue.total', growthData.overview.revenue, { currency: 'USD' }, now);
      this.recordMetric('business.users.total', growthData.overview.totalUsers, { type: 'registered' }, now);
      this.recordMetric('business.growth.rate', growthData.overview.growth, { unit: 'percent' }, now);

    } catch (error) {
      console.error('Failed to collect business metrics:', error);
    }
  }

  /**
   * Record a metric point
   */
  private recordMetric(metric: string, value: number, tags: Record<string, string> = {}, timestamp?: Date): void {
    this.metricsBuffer.push({
      timestamp: timestamp || new Date(),
      metric,
      value,
      tags
    });

    // Flush buffer if it's getting full
    if (this.metricsBuffer.length >= this.bufferFlushSize) {
      this.flushMetricsBuffer();
    }
  }

  /**
   * Flush metrics buffer
   */
  private async flushMetricsBuffer(): Promise<void> {
    if (this.metricsBuffer.length === 0) return;

    try {
      const metrics = this.metricsBuffer.splice(0, this.bufferFlushSize);
      
      // Track metrics as analytics events
      for (const metric of metrics) {
        await empireAnalytics.track({
          type: 'metric_collected',
          data: {
            metric: metric.metric,
            value: metric.value,
            tags: metric.tags
          },
          timestamp: metric.timestamp
        });
      }

      console.log(`✅ Flushed ${metrics.length} metrics to analytics`);
    } catch (error) {
      console.error('Failed to flush metrics buffer:', error);
    }
  }

  /**
   * Aggregate metrics for different time periods
   */
  private async aggregateMetrics(): Promise<void> {
    try {
      const now = new Date();
      const periods = [
        { name: '1m', minutes: 1 },
        { name: '5m', minutes: 5 },
        { name: '1h', minutes: 60 },
        { name: '1d', minutes: 1440 }
      ];

      // Group metrics by name
      const metricGroups = new Map<string, MetricPoint[]>();
      
      this.metricsBuffer.forEach(point => {
        if (!metricGroups.has(point.metric)) {
          metricGroups.set(point.metric, []);
        }
        metricGroups.get(point.metric)!.push(point);
      });

      // Aggregate each metric for each period
      for (const [metricName, points] of metricGroups) {
        for (const period of periods) {
          const cutoff = new Date(now.getTime() - period.minutes * 60 * 1000);
          const relevantPoints = points.filter(p => p.timestamp >= cutoff);
          
          if (relevantPoints.length > 0) {
            const values = relevantPoints.map(p => p.value);
            const aggregated = this.calculateAggregation(metricName, period.name, values);
            
            this.aggregatedMetrics.set(`${metricName}:${period.name}`, aggregated);
          }
        }
      }

      console.log('✅ Metrics aggregation completed');
    } catch (error) {
      console.error('Failed to aggregate metrics:', error);
    }
  }

  /**
   * Calculate aggregation for a set of values
   */
  private calculateAggregation(metric: string, period: string, values: number[]): AggregatedMetric {
    const sorted = [...values].sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;

    return {
      metric,
      period,
      value: sum,
      min: Math.min(...values),
      max: Math.max(...values),
      avg,
      count: values.length,
      percentiles: {
        p50: this.calculatePercentile(sorted, 0.5),
        p90: this.calculatePercentile(sorted, 0.9),
        p95: this.calculatePercentile(sorted, 0.95),
        p99: this.calculatePercentile(sorted, 0.99)
      }
    };
  }

  /**
   * Calculate percentile value
   */
  private calculatePercentile(sortedValues: number[], percentile: number): number {
    const index = Math.ceil(sortedValues.length * percentile) - 1;
    return sortedValues[Math.max(0, index)];
  }

  /**
   * Get current metrics snapshot
   */
  async getMetricsSnapshot(): Promise<{
    system: Record<string, number>;
    business: Record<string, number>;
    aggregated: Record<string, AggregatedMetric>;
    bufferStatus: {
      size: number;
      lastFlush: Date;
    };
  }> {
    try {
      const systemMetrics: Record<string, number> = {};
      const businessMetrics: Record<string, number> = {};
      
      // Get latest metrics from buffer
      const latestMetrics = this.metricsBuffer.slice(-50); // Last 50 metrics
      
      latestMetrics.forEach(point => {
        if (point.metric.startsWith('system.')) {
          systemMetrics[point.metric] = point.value;
        } else if (point.metric.startsWith('business.')) {
          businessMetrics[point.metric] = point.value;
        }
      });

      const aggregated: Record<string, AggregatedMetric> = {};
      this.aggregatedMetrics.forEach((value, key) => {
        aggregated[key] = value;
      });

      return {
        system: systemMetrics,
        business: businessMetrics,
        aggregated,
        bufferStatus: {
          size: this.metricsBuffer.length,
          lastFlush: new Date()
        }
      };
    } catch (error) {
      console.error('Failed to get metrics snapshot:', error);
      return {
        system: {},
        business: {},
        aggregated: {},
        bufferStatus: { size: 0, lastFlush: new Date() }
      };
    }
  }

  /**
   * Get metrics for specific time range
   */
  async getMetricsForRange(
    startTime: Date,
    endTime: Date,
    metricFilter?: string
  ): Promise<MetricPoint[]> {
    try {
      return this.metricsBuffer.filter(point => {
        const timeMatch = point.timestamp >= startTime && point.timestamp <= endTime;
        const metricMatch = !metricFilter || point.metric.includes(metricFilter);
        return timeMatch && metricMatch;
      });
    } catch (error) {
      console.error('Failed to get metrics for range:', error);
      return [];
    }
  }

  /**
   * Get top metrics by activity
   */
  async getTopMetrics(limit = 10): Promise<Array<{
    metric: string;
    count: number;
    latestValue: number;
    avgValue: number;
  }>> {
    try {
      const metricCounts = new Map<string, { count: number; sum: number; latest: number }>();
      
      this.metricsBuffer.forEach(point => {
        if (!metricCounts.has(point.metric)) {
          metricCounts.set(point.metric, { count: 0, sum: 0, latest: 0 });
        }
        const stats = metricCounts.get(point.metric)!;
        stats.count++;
        stats.sum += point.value;
        stats.latest = point.value;
      });

      return Array.from(metricCounts.entries())
        .map(([metric, stats]) => ({
          metric,
          count: stats.count,
          latestValue: stats.latest,
          avgValue: stats.sum / stats.count
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);
    } catch (error) {
      console.error('Failed to get top metrics:', error);
      return [];
    }
  }

  /**
   * Export metrics for external systems
   */
  async exportMetrics(format: 'json' | 'csv' = 'json'): Promise<string> {
    try {
      const snapshot = await this.getMetricsSnapshot();
      
      if (format === 'json') {
        return JSON.stringify(snapshot, null, 2);
      } else {
        // Simple CSV export
        const lines = ['timestamp,metric,value,tags'];
        this.metricsBuffer.forEach(point => {
          const tags = JSON.stringify(point.tags).replace(/,/g, ';');
          lines.push(`${point.timestamp.toISOString()},${point.metric},${point.value},"${tags}"`);
        });
        return lines.join('\n');
      }
    } catch (error) {
      console.error('Failed to export metrics:', error);
      return format === 'json' ? '{}' : '';
    }
  }
}

export const empireMetricsCollector = new EmpireMetricsCollector();
export { EmpireMetricsCollector };