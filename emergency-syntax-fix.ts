#!/usr/bin/env tsx

/**
 * EMERGENCY SYNTAX REPAIR
 * Fix any syntax errors introduced during optimization
 */

import fs from 'fs/promises';
import { glob } from 'glob';

async function fixSyntaxErrors(): Promise<void> {
  // Debug log removed for production
  
  const files = await glob('**/*.ts', { 
    ignore: ['node_modules/**', 'dist/**', '.git/**', '**/*.d.ts'] 
  });

  for (const filePath of files) {
    try {
      const content = await fs.readFile(filePath, 'utf8');
      let newContent = content;
      
      // Fix common syntax issues introduced during optimization
      
      // Fix missing semicolons after Debug log removed
      newContent = newContent.replace(
        /\/\/ Debug log removed for production\n\s*\)/g,
        '// Debug log removed for production\n  );'
      );
      
      // Fix broken function calls
      newContent = newContent.replace(
        /console\.log\(\s*\/\/ Debug log removed for production/g,
        '// Debug log removed for production'
      );
      
      // Fix syntax where ) appears without matching (
      newContent = newContent.replace(
        /^(\s*)\)\s*$/gm,
        '// Syntax fix: removed orphaned closing parenthesis'
      );
      
      // Fix broken method calls
      newContent = newContent.replace(
        /(\w+)\(\s*\/\/ Debug log removed for production/g,
        '// Debug log removed for production (was $1 call)'
      );
      
      if (newContent !== content != null) {
        await fs.writeFile(filePath, newContent, 'utf8');
        // Debug log removed for production
      }
      
    } catch (error) {
      console.warn(`⚠️ Could not fix ${filePath}:`, (error as Error).message);
    }
  }
  
  // Debug log removed for production
}

fixSyntaxErrors().catch(console.error);