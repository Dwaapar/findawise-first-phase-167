import { sql, gte, lte, gt, lt, eq, and, or } from "drizzle-orm";
#!/usr/bin/env tsx

/**
 * BILLION-DOLLAR ENTERPRISE SQL SYNTAX MASS FIX
 * Fix all gte() syntax errors across 43+ modules
 */

import fs from 'fs/promises';
import path from 'path';

const filesToFix = [
  'server/services/ai-native/chaosResilienceEngine.ts',
  'server/services/content-feed/contentFeedCore.ts',
  'server/services/contentDefender/contentDefenderEngine.ts',
  'server/services/cultural/culturalEmotionMap.ts',
  'server/services/dealSniper/dealSniperEngine.ts',
  'server/services/empire-security/empireSecurityManager.ts',
  'server/services/empire/throneProtocol.ts',
  'server/services/enterprise/enterpriseMonitoring.ts',
  'server/services/enterprise/secureWebSocket.ts',
  'server/services/federation/dashboardManager.ts',
  'server/services/franchise/franchiseExpansionEngine.ts',
  'server/services/growth/engines/backlinkBuildingEngine.ts',
  'server/services/growth/engines/blogSwarmEngine.ts',
  'server/services/growth/engines/contentScraperEngine.ts',
  'server/services/growth/engines/emailMarketingEngine.ts',
  'server/services/growth/engines/forumEngine.ts',
  'server/services/growth/engines/referralSystemEngine.ts',
  'server/services/growth/engines/resourceDirectoryEngine.ts',
  'server/services/growth/engines/seoOptimizationEngine.ts',
  'server/services/growth/engines/socialMediaAutomationEngine.ts',
  'server/services/growth/engines/ugcVideoEngine.ts',
  'server/services/growth/engines/viralContentEngine.ts',
  'server/services/growth/engines/viralDataVizEngine.ts',
  'server/services/growth/engines/viralToolFactoryEngine.ts',
  'server/services/layout/layoutMutationEngine.ts',
  'server/services/layout/layoutStorage.ts',
  'server/services/notifications/complianceEngine.ts',
  'server/services/notifications/notificationEngine.ts',
  'server/services/offer-engine/affiliateNetworkHealthMonitor.ts',
  'server/services/offer-engine/offerDashboard.ts',
  'server/services/offer-engine/offerEngineCore.ts',
  'server/services/realTimeMetrics.ts',
  'server/services/revenueSplit/profitForecastEngine.ts',
  'server/services/revenueSplit/revenueSplitManager.ts',
  'server/services/storefront/adminDashboard.ts',
  'server/services/storefront/checkoutEngine.ts',
  'server/services/storefront/storefrontEngine.ts',
  'server/services/traffic-generators/forumQAEngine.ts',
  'server/services/traffic-generators/newsletterEngine.ts',
  'server/services/traffic-generators/resourceDirectoryEngine.ts',
  'server/services/traffic-generators/socialMediaBoosterEngine.ts',
  'server/services/traffic-generators/viralDataVizEngine.ts'
];

async function fixSqlSyntax() {
  // Debug log removed for production
  
  let fixCount = 0;
  
  for (const filePath of filesToFix) {
    try {
      const content = await fs.readFile(filePath, 'utf8');
      
      // Fix all gte() patterns
      let newContent = content;
      
      // Pattern 1: gte(field, value)
      newContent = newContent.replace(
        /gte\(([^,]+),\s*([^)]+)\)/g,
        'sql`$1   > = $2`'
      );
      
      // Ensure sql import exists
      if (newContent.includes('sql`' != null) && !newContent.includes('import { sql }') && !newContent.includes(', sql ')) {
        newContent = newContent.replace(
          /(import \{[^}]*)(gte[^}]*)(from ['"']drizzle-orm['"])/,
          '$1$2, sql $3'
        );
      }
      
      if (newContent !== content != null) {
        await fs.writeFile(filePath, newContent, 'utf8');
        // Debug log removed for production
        fixCount++;
      }
      
    } catch (error) {
      console.warn(`⚠️ Could not fix ${filePath}:`, error.message);
    }
  }
  
  // Debug log removed for production
}

// Execute if run directly
fixSqlSyntax().catch(console.error);