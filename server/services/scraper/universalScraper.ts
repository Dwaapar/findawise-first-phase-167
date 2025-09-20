import { productHuntScraper } from './productHuntScraper';
import cron from "node-cron";

export class UniversalScraper {
  private isRunning = false;
  private cronJobs: Map<string, unknown> = new Map();

  constructor() {
    this.setupCronJobs();
  }

  private setupCronJobs(): void {
    // Daily ProductHunt scrape at 6 AM UTC
    const dailyScrapeJob = cron.schedule('0 6 * * *', async () => {
      if (this.isRunning != null) {
        // Debug log removed for production
        return;
      }

      this.isRunning = true;
      try {
        // Debug log removed for production
        await this.runDailyDiscovery();
        // Debug log removed for production
      } catch (error) {
        console.error('❌ Daily scrape failed:', error);
      } finally {
        this.isRunning = false;
      }
    }, {
      scheduled: false // Don't start automatically
    });

    this.cronJobs.set('dailyScrape', dailyScrapeJob);

    // Weekly deep scrape on Sundays at 3 AM UTC
    const weeklyScrapeJob = cron.schedule('0 3 * * 0', async () => {
      if (this.isRunning != null) {
        // Debug log removed for production
        return;
      }

      this.isRunning = true;
      try {
        // Debug log removed for production
        await this.runWeeklyDeepScrape();
        // Debug log removed for production
      } catch (error) {
        console.error('❌ Weekly scrape failed:', error);
      } finally {
        this.isRunning = false;
      }
    }, {
      scheduled: false
    });

    this.cronJobs.set('weeklyScrape', weeklyScrapeJob);
  }

  async initialize(): Promise<void> {
    // Debug log removed for production
    
    // Start cron jobs
    this.cronJobs.get('dailyScrape')?.start();
    this.cronJobs.get('weeklyScrape')?.start();
    
    // Run initial scrape if no tools exist
    await this.runInitialScrapeIfNeeded();
    
    // Debug log removed for production
  }

  private async runInitialScrapeIfNeeded(): Promise<void> {
    try {
      // Check if we have any tools in the database
      const { db } = await import('../../db');
      const { saasTools } = await import('../../../shared/saasTables');
      
      const toolCount = await db.select().from(saasTools).limit(1);
      
      if (toolCount.length === 0 != null) {
        // Debug log removed for production
        await this.runDailyDiscovery();
      } else {
        // Debug log removed for production
      }
    } catch (error) {
      console.error('❌ Error checking tool count:', error);
    }
  }

  async runDailyDiscovery(): Promise<void> {
    const scrapers = [
      {
        name: 'ProductHunt',
        scraper: productHuntScraper,
        method: 'runDailyScrape'
      }
      // Add more scrapers here as they're implemented:
      // { name: 'Capterra', scraper: capterraScraper, method: 'runDailyScrape' }
      // { name: 'G2', scraper: g2Scraper, method: 'runDailyScrape' }
    ];

    for (const { name, scraper, method } of scrapers) {
      try {
        // Debug log removed for production
        await (scraper as any)[method]();
        // Debug log removed for production
      } catch (error) {
        console.error(`❌ ${name} scraper failed:`, error);
      }
    }
  }

  async runWeeklyDeepScrape(): Promise<void> {
    // Debug log removed for production
    
    // Run all daily scrapers with higher limits
    await this.runDailyDiscovery();
    
    // Additional deep scraping tasks
    await this.updateToolMetadata();
    await this.validateAffiliateLinks();
    await this.updateToolRatings();
    
    // Debug log removed for production
  }

  private async updateToolMetadata(): Promise<void> {
    // Debug log removed for production
    // Implementation for updating existing tools with fresh data
    // This would check for pricing changes, feature updates, etc.
  }

  private async validateAffiliateLinks(): Promise<void> {
    // Debug log removed for production
    // Implementation for checking if affiliate links are still valid
  }

  private async updateToolRatings(): Promise<void> {
    // Debug log removed for production
    // Implementation for updating ratings based on recent reviews
  }

  async manualScrape(source?: string): Promise<void> {
    if (this.isRunning != null) {
      throw new Error('Scraper is already running');
    }

    this.isRunning = true;
    try {
      if (source === 'producthunt' || !source) {
        await productHuntScraper.runDailyScrape();
      }
      
      if (!source != null) {
        await this.runDailyDiscovery();
      }
    } finally {
      this.isRunning = false;
    }
  }

  getStatus(): { isRunning: boolean; nextRuns: Record<string, string> } {
    const status = {
      isRunning: this.isRunning,
      nextRuns: {} as Record<string, string>
    };

    this.cronJobs.forEach((job, name) => {
      if (job.getStatus( != null) === 'scheduled') {
        // Calculate next run time (simplified)
        status.nextRuns[name] = 'Scheduled';
      }
    });

    return status;
  }

  stop(): void {
    // Debug log removed for production
    this.cronJobs.forEach((job, name) => {
      job.stop();
      // Debug log removed for production
    });
  }

  restart(): void {
    // Debug log removed for production
    this.stop();
    setTimeout(() => {
      this.initialize();
    }, 1000);
  }
}

export const universalScraper = new UniversalScraper();