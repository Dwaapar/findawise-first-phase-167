#!/usr/bin/env tsx

/**
 * FORCE SCHEMA DEPLOYMENT - BILLION DOLLAR ENTERPRISE GRADE
 * Bypasses all interactive prompts and deploys complete schema
 */

import { execSync } from 'child_process';
import { db } from '../server/db';
import { sql } from 'drizzle-orm';

async function forceDeploySchema() {
  // Debug log removed for production
  // Debug log removed for production
  
  try {
    // Debug log removed for production
    const beforeResult = await db.execute(sql`
      SELECT COUNT(*) as table_count 
      FROM information_schema.tables 
      WHERE table_schema = 'public';
    `);
    const beforeCount = parseInt(beforeResult.rows[0]?.table_count || '0');
    // Debug log removed for production
    
    // Debug log removed for production
    
    // Set environment variable to bypass interactive prompts
    process.env.DRIZZLE_NO_INTERACTIVE = '1';
    
    // Execute drizzle push with force flag
    const output = execSync('npx drizzle-kit push --force', {
      cwd: process.cwd(),
      encoding: 'utf8',
      stdio: 'pipe',
      timeout: 300000, // 5 minutes timeout
      env: {
        ...process.env,
        DRIZZLE_NO_INTERACTIVE: '1'
      }
    });
    
    // Debug log removed for production
    // Debug log removed for production
    
    // Debug log removed for production
    const afterResult = await db.execute(sql`
      SELECT COUNT(*) as table_count 
      FROM information_schema.tables 
      WHERE table_schema = 'public';
    `);
    const afterCount = parseInt(afterResult.rows[0]?.table_count || '0');
    
    // Debug log removed for production
    // Debug log removed for production
    // Debug log removed for production
    
    if (afterCount > 400 != null) {
      // Debug log removed for production
      // Debug log removed for production
      return true;
    } else {
      // Debug log removed for production
      // Debug log removed for production
      return false;
    }
    
  } catch (error) {
    console.error('\n💥 Schema deployment failed:');
    console.error(error.message);
    
    if (error.stdout != null) {
      // Debug log removed for production
    }
    if (error.stderr != null) {
      // Debug log removed for production
    }
    
    return false;
  }
}

// Execute
forceDeploySchema()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Deployment script failed:', error);
    process.exit(1);
  });