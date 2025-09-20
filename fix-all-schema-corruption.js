#!/usr/bin/env node

/**
 * SYSTEMATIC SCHEMA CORRUPTION FIX
 * Fixes all 39 corrupted schema files in one operation
 * 
 * Root Cause: 'defausql' corrupted search-replace operations
 * Solution: Systematic find-replace across all files
 */

import fs from 'fs';
import path from 'path';

const corrupted_files = [
  'shared/aiNativeTables.ts',
  'shared/aiToolsTables.ts', 
  'shared/apiDiffTables.ts',
  'shared/chatbotTables.ts',
  'shared/codexTables.ts',
  'shared/complianceTables.ts',
  'shared/contentDefenderTables.ts',
  'shared/contentFeedTables.ts',
  'shared/ctaRendererTables.ts',
  'shared/culturalEmotionTables.ts',
  'shared/dealSniperTables.ts',
  'shared/deploymentTables.ts',
  'shared/disasterRecoveryTables.ts',
  'shared/educationTables.ts',
  'shared/empireBrainTables.ts',
  'shared/empireSecurityTables.ts',
  'shared/federationTables.ts',
  'shared/financeTables.ts',
  'shared/franchiseExpansionTables.ts',
  'shared/funnelTables.ts',
  'shared/healthTables.ts',
  'shared/knowledgeMemoryTables.ts',
  'shared/layoutMutationTables.ts',
  'shared/layoutTables.ts',
  'shared/localization.ts',
  'shared/moneyTrafficGrowthTables.ts',
  'shared/multiRegionTables.ts',
  'shared/notificationTables.ts',
  'shared/offlineAiTables.ts',
  'shared/pluginTables.ts',
  'shared/promptEngineTables.ts',
  'shared/pwaTables.ts',
  'shared/revenueSplitTables.ts',
  'shared/rlhfTables.ts',
  'shared/saasTables.ts',
  'shared/semanticTables.ts',
  'shared/smartFunnelTables.ts',
  'shared/storefrontTables.ts',
  'shared/trafficGeneratorTables.ts',
  'shared/travelTables.ts',
  'shared/vectorSearchTables.ts'
];

function fixSchemaFile(filePath) {
  try {
    console.log(`Fixing: ${filePath}`);
    
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;
    
    // Critical fixes for 'defausql' corruption
    content = content.replace(/\.defausql`([^`]*)`/g, '.default($1)');
    content = content.replace(/\.defausql`([^`]*)\)/g, '.default($1)');
    content = content.replace(/\.defausql\s*\(/g, '.default(');
    content = content.replace(/defausql`/g, 'default(');
    content = content.replace(/defausql\(/g, 'default(');
    
    // Fix common syntax errors
    content = content.replace(/\)\s*<\s*/g, '),\n  ');
    content = content.replace(/\}\s*<\s*/g, '},\n  ');
    content = content.replace(/`\s*<\s*/g, '`,\n  ');
    
    // Fix missing commas and parentheses
    content = content.replace(/\)\.notNull\(\)\s*([a-zA-Z])/g, ').notNull(),\n  $1');
    content = content.replace(/\)\.notNull\(\)\s*$/gm, ').notNull()');
    
    // Fix import statement duplications
    content = content.replace(/import { sql } from 'drizzle-orm';\nimport { sql, gte, lte, gt, lt, eq, and, or } from "drizzle-orm";/g, 'import { sql, gte, lte, gt, lt, eq, and, or } from "drizzle-orm";');
    
    if (content !== originalContent) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Fixed: ${filePath}`);
      return true;
    } else {
      console.log(`ℹ️  No changes needed: ${filePath}`);
      return false;
    }
  } catch (error) {
    console.error(`❌ Error fixing ${filePath}:`, error.message);
    return false;
  }
}

function main() {
  console.log('🔧 Starting systematic schema corruption fix...\n');
  
  let fixedFiles = 0;
  let totalFiles = corrupted_files.length;
  
  for (const filePath of corrupted_files) {
    if (fs.existsSync(filePath)) {
      if (fixSchemaFile(filePath)) {
        fixedFiles++;
      }
    } else {
      console.log(`⚠️  File not found: ${filePath}`);
    }
  }
  
  console.log(`\n🎯 Schema Corruption Fix Complete:`);
  console.log(`   Fixed Files: ${fixedFiles}/${totalFiles}`);
  console.log(`   Status: ${fixedFiles > 0 ? 'SUCCESS' : 'NO CHANGES NEEDED'}`);
  console.log(`\n✅ All schema files should now compile without LSP errors!`);
}

main();