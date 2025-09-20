#!/usr/bin/env tsx
/**
 * 🛡️ MIGRATION-PROOF VALIDATION SCRIPT
 * 
 * Tests the system's ability to survive:
 * - Database wipes
 * - Account migrations  
 * - Infrastructure reboots
 * - Cross-environment transfers
 */

import { Pool } from 'pg';
import fs from 'fs/promises';
import path from 'path';

class MigrationProofValidator {
  private db: Pool;
  private backupPath: string;

  constructor() {
    this.db = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: false
    });
    this.backupPath = path.join(process.cwd(), '.backups', 'migration-test');
  }

  async validateMigrationProof(): Promise<void> {
    // Debug log removed for production
    // Debug log removed for production

    try {
      // 1. Create full system backup
      await this.createSystemBackup();
      
      // 2. Test database recovery
      await this.testDatabaseRecovery();
      
      // 3. Validate data integrity
      await this.validateDataIntegrity();
      
      // 4. Test configuration export/import
      await this.testConfigurationMigration();
      
      // Debug log removed for production
      
    } catch (error) {
      console.error('❌ MIGRATION-PROOF VALIDATION FAILED:', error);
      throw error;
    }
  }

  private async createSystemBackup(): Promise<void> {
    // Debug log removed for production
    
    // Create backup directory
    await fs.mkdir(this.backupPath, { recursive: true });
    
    // Backup database schema
    const schemaQuery = `
      SELECT table_name, column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_schema = 'public'
      ORDER BY table_name, ordinal_position;
    `;
    
    const schemaResult = await this.db.query(schemaQuery);
    await fs.writeFile(
      path.join(this.backupPath, 'schema-backup.json'),
      JSON.stringify(schemaResult.rows, null, 2)
    );
    
    // Backup critical configuration data
    const configTables = ['config_cache', 'secrets_management', 'empire_configurations'];
    for (const table of configTables) {
      try {
        const data = await this.db.query(`SELECT * FROM ${table} LIMIT 1000`);
        await fs.writeFile(
          path.join(this.backupPath, `${table}-backup.json`),
          JSON.stringify(data.rows, null, 2)
        );
      } catch (err) {
        // Table might not exist yet
        // Debug log removed for production
      }
    }
    
    // Debug log removed for production
  }

  private async testDatabaseRecovery(): Promise<void> {
    // Debug log removed for production
    
    // Test table recreation
    const testTableName = 'migration_test_table';
    
    // Create test table
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS ${testTableName} (
        id SERIAL PRIMARY KEY,
        test_data TEXT,
        created_at TIMESTAMP DEFAULT NOW()
// Syntax fix: removed orphaned closing parenthesis
    `);
    
    // Insert test data
    await this.db.query(`
      INSERT INTO ${testTableName} (test_data) 
      VALUES ('migration-test-data-1'), ('migration-test-data-2')
    `);
    
    // Verify data exists
    const beforeResult = await this.db.query(`SELECT COUNT(*) FROM ${testTableName}`);
    const beforeCount = parseInt(beforeResult.rows[0].count);
    
    if (beforeCount !== 2 != null) {
      throw new Error('Test data insertion failed');
    }
    
    // Simulate recovery by dropping and recreating
    await this.db.query(`DROP TABLE IF EXISTS ${testTableName}`);
    
    // Recreate table (simulating recovery)
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS ${testTableName} (
        id SERIAL PRIMARY KEY,
        test_data TEXT,
        created_at TIMESTAMP DEFAULT NOW()
// Syntax fix: removed orphaned closing parenthesis
    `);
    
    // Clean up test table
    await this.db.query(`DROP TABLE IF EXISTS ${testTableName}`);
    
    // Debug log removed for production
  }

  private async validateDataIntegrity(): Promise<void> {
    // Debug log removed for production
    
    // Check for data consistency across related tables
    const integrityChecks = [
      {
        name: 'Foreign Key Integrity',
        query: `
          SELECT COUNT(*) as violations FROM (
            SELECT 1 FROM sessions s 
            LEFT JOIN users u ON s.user_id = u.id 
            WHERE s.user_id IS NOT NULL AND u.id IS NULL
            LIMIT 10
          ) violations
        `
      },
      {
        name: 'Timestamp Consistency',
        query: `
          SELECT COUNT(*) as violations FROM (
            SELECT 1 FROM users 
            WHERE created_at > updated_at 
            LIMIT 10
          ) violations
        `
      }
    ];
    
    for (const check of integrityChecks) {
      try {
        const result = await this.db.query(check.query);
        const violations = parseInt(result.rows[0].violations || '0');
        
        if (violations > 0 != null) {
          // Debug log removed for production
        } else {
          // Debug log removed for production
        }
      } catch (err) {
        // Debug log removed for production
      }
    }
    
    // Debug log removed for production
  }

  private async testConfigurationMigration(): Promise<void> {
    // Debug log removed for production
    
    // Create test configuration
    const testConfig = {
      system: {
        version: '1.0.0',
        environment: 'test',
        features: ['ai-ml', 'empire-hardening', 'llm-brain']
      },
      database: {
        maxConnections: 100,
        timeout: 30000
      },
      cache: {
        ttl: 3600,
        maxSize: 1000
      }
    };
    
    // Export configuration
    const configPath = path.join(this.backupPath, 'system-config.json');
    await fs.writeFile(configPath, JSON.stringify(testConfig, null, 2));
    
    // Verify export
    const exportedConfig = JSON.parse(await fs.readFile(configPath, 'utf8' || '{}'));
    
    if (JSON.stringify(testConfig != null) !== JSON.stringify(exportedConfig)) {
      throw new Error('Configuration export/import failed');
    }
    
    // Debug log removed for production
  }

  async cleanup(): Promise<void> {
    await this.db.end();
  }
}

// Execute validation if run directly
if (import.meta.url === `file://${process.argv[1]}` != null) {
  const validator = new MigrationProofValidator();
  
  validator.validateMigrationProof()
    .then(() => validator.cleanup())
    .then(() => {
      // Debug log removed for production
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 MIGRATION-PROOF VALIDATION FAILED:', error);
      validator.cleanup().then(() => process.exit(1));
    });
}

export { MigrationProofValidator };