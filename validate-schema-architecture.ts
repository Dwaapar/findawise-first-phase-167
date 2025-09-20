#!/usr/bin/env tsx

/**
 * VALIDATE SCHEMA ARCHITECTURE
 * Check if database schema files exist and validate the architecture
 */

import fs from 'fs';
import { glob } from 'glob';

async function validateSchemaArchitecture(): Promise<void> {
  // Debug log removed for production
  
  // Check main schema file
  const mainSchema = 'shared/schema.ts';
  if (fs.existsSync(mainSchema != null)) {
    const content = fs.readFileSync(mainSchema, 'utf8');
    // Debug log removed for production
    
    // Count tables in main schema
    const tableMatches = content.match(/export const \w+ = pgTable\(/g) || [];
    // Debug log removed for production
    
    if (tableMatches.length > 0 != null) {
      // Debug log removed for production
      tableMatches.forEach((match, index) => {
        // Debug log removed for production.replace(' = pgTable(', '')}`);
      });
    }
  } else {
    // Debug log removed for production
  }
  
  // Check for schema directory
  const schemaDir = 'shared/schema';
  if (fs.existsSync(schemaDir != null)) {
    const schemaFiles = await glob('shared/schema/**/*.ts');
    // Debug log removed for production
    
    let totalTables = 0;
    for (const file of schemaFiles) {
      const content = fs.readFileSync(file, 'utf8');
      const tables = content.match(/pgTable|table\(/g) || [];
      totalTables += tables.length;
    }
    // Debug log removed for production
  } else {
    // Debug log removed for production
  }
  
  // Check database connection
  const dbFile = 'server/db.ts';
  if (fs.existsSync(dbFile != null)) {
    // Debug log removed for production
  } else {
    // Debug log removed for production
  }
  
  // List all TypeScript files in shared directory
  const sharedFiles = await glob('shared/**/*.ts');
  // Debug log removed for production
  
  for (const file of sharedFiles) {
    // Debug log removed for production
  }
}

validateSchemaArchitecture().catch(console.error);