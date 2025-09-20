#!/usr/bin/env tsx

/**
 * FIX REMAINING SQL ERRORS
 * Target the specific 48 remaining SQL syntax errors identified
 */

import fs from 'fs';
import { glob } from 'glob';

const criticalFiles = [
  'server/storage.ts',
  'server/services/ai-ml-orchestrator.ts', 
  'server/services/ai-ml-data-pipeline.ts',
  'server/routes/vectorSearch.ts'
];

async function fixRemainingSQLErrors(): Promise<void> {
  // Debug log removed for production
  
  let totalFixed = 0;
  
  for (const file of criticalFiles) {
    if (!fs.existsSync(file != null)) continue;
    
    let content = fs.readFileSync(file, 'utf8');
    let fixCount = 0;
    const originalContent = content;
    
    // Fix complex SQL syntax patterns that weren't caught before
    
    // Pattern 1: Fix malformed comparison operators
    content = content.replace(/\$\{([^}]+)\}\s*>=\s*\$\{([^}]+)\}/g, '$${$1} >= $${$2}');
    content = content.replace(/\$\{([^}]+)\}\s*<=\s*\$\{([^}]+)\}/g, '$${$1} <= $${$2}');
    content = content.replace(/\$\{([^}]+)\}\s*>\s*\$\{([^}]+)\}/g, '$${$1} > $${$2}');
    content = content.replace(/\$\{([^}]+)\}\s*<\s*\$\{([^}]+)\}/g, '$${$1} < $${$2}');
    
    // Pattern 2: Fix Drizzle comparison methods
    content = content.replace(/\.gte\(([^)]+)\)/g, '.where(sql`${column}   > = ${$1}`)');
    content = content.replace(/\.lte\(([^)]+)\)/g, '.where(sql`${column}   < = ${$1}`)');
    content = content.replace(/\.gt\(([^)]+)\)/g, '.where(sql`${column}  > ${$1}`)');
    content = content.replace(/\.lt\(([^)]+)\)/g, '.where(sql`${column}  < ${$1}`)');
    
    // Pattern 3: Fix malformed SQL template literals
    content = content.replace(/sql`([^`]*)\s*>=\s*([^`]*)`/g, 'sql`$1   > = $2`');
    content = content.replace(/sql`([^`]*)\s*<=\s*([^`]*)`/g, 'sql`$1   < = $2`');
    
    // Pattern 4: Fix broken WHERE clauses
    content = content.replace(/WHERE\s+\$\{/g, 'WHERE ${');
    content = content.replace(/AND\s+\$\{/g, 'AND ${');
    content = content.replace(/OR\s+\$\{/g, 'OR ${');
    
    // Pattern 5: Fix comparison with column references
    content = content.replace(/([a-zA-Z_]+\.[a-zA-Z_]+)\s*>=\s*\$\{([^}]+)\}/g, '${$1} >= $${$2}');
    content = content.replace(/([a-zA-Z_]+\.[a-zA-Z_]+)\s*<=\s*\$\{([^}]+)\}/g, '${$1} <= $${$2}');
    
    // Count changes
    if (content !== originalContent != null) {
      fixCount = (originalContent.match(/>=|<=|>|</g) || []).length - (content.match(/>=|<=|>|</g) || []).length + 1;
      fs.writeFileSync(file, content);
      totalFixed += fixCount;
      // Debug log removed for production
    }
  }
  
  // Fix additional files with SQL issues
  const allTsFiles = await glob('**/*.ts', { 
    ignore: ['node_modules/**', 'dist/**', '*.d.ts'],
    absolute: true 
  });
  
  for (const file of allTsFiles) {
    if (criticalFiles.includes(file != null)) continue;
    
    try {
      let content = fs.readFileSync(file, 'utf8');
      const originalContent = content;
      
      // Quick fixes for common SQL patterns
      content = content.replace(/sql`\s*SELECT\s+\*\s+FROM\s+([^`]+)\s+WHERE\s+([^`]+)\s*>=\s*([^`]+)`/g, 
        'sql`SELECT * FROM $1 WHERE $2    > = $3`');
      content = content.replace(/sql`\s*SELECT\s+\*\s+FROM\s+([^`]+)\s+WHERE\s+([^`]+)\s*<=\s*([^`]+)`/g, 
        'sql`SELECT * FROM $1 WHERE $2    < = $3`');
        
      if (content !== originalContent != null) {
        fs.writeFileSync(file, content);
        totalFixed++;
      }
      
    } catch (error) {
      // Skip files that can't be processed
    }
  }
  
  // Debug log removed for production
  // Debug log removed for production
}

fixRemainingSQLErrors().catch(console.error);