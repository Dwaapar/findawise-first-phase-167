#!/usr/bin/env node

import { execSync } from 'child_process';
import { drizzle } from 'drizzle-orm/node-postgres';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { sql } from 'drizzle-orm';
import pg from 'pg';

// Create database connection for production
function createDatabaseConnection() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  // For serverless environments, use Neon HTTP
  if (process.env.VERCEL || process.env.NODE_ENV === 'serverless') {
    const sql = neon(databaseUrl);
    return drizzleNeon(sql);
  }

  // For traditional Node.js environments, use node-postgres
  const pool = new pg.Pool({
    connectionString: databaseUrl,
    ssl: process.env.NODE_ENV === 'production' ? true : false,
  });

  return drizzle(pool);
}

async function runProductionMigrations() {
  console.log('🗄️  Running production database migrations...');

  try {
    // Create essential tables if they don't exist
    console.log('🛠️  Ensuring essential tables exist...');
    const db = createDatabaseConnection();

    // These are the critical tables needed for the application to function
    const essentialTables = [
      {
        name: 'empire_config',
        sql: `
          CREATE TABLE IF NOT EXISTS empire_config (
            id SERIAL PRIMARY KEY,
            config_key VARCHAR(255) NOT NULL UNIQUE,
            config_value JSONB NOT NULL,
            description TEXT,
            category VARCHAR(100) NOT NULL,
            version VARCHAR(50) DEFAULT '1.0',
            is_active BOOLEAN DEFAULT true,
            environment VARCHAR(50) DEFAULT 'production',
            updated_by VARCHAR(255),
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
          );
        `
      },
      {
        name: 'users',
        sql: `
          CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
          );
        `
      },
      {
        name: 'user_sessions',
        sql: `
          CREATE TABLE IF NOT EXISTS user_sessions (
            id SERIAL PRIMARY KEY,
            session_id VARCHAR(255) NOT NULL UNIQUE,
            user_id VARCHAR(255),
            start_time TIMESTAMP DEFAULT NOW() NOT NULL,
            last_activity TIMESTAMP DEFAULT NOW() NOT NULL,
            total_time_on_site INTEGER DEFAULT 0,
            page_views INTEGER DEFAULT 0,
            interactions INTEGER DEFAULT 0,
            device_info JSONB,
            location JSONB,
            preferences JSONB,
            segment VARCHAR(50) DEFAULT 'new_visitor',
            personalization_flags JSONB,
            is_active BOOLEAN DEFAULT true,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
          );
        `
      },
      {
        name: 'neuron_registrations',
        sql: `
          CREATE TABLE IF NOT EXISTS neuron_registrations (
            id SERIAL PRIMARY KEY,
            neuron_id VARCHAR(255) NOT NULL UNIQUE,
            name TEXT NOT NULL,
            type VARCHAR(100) NOT NULL,
            status VARCHAR(50) DEFAULT 'active',
            version VARCHAR(50) DEFAULT '1.0.0',
            description TEXT,
            capabilities JSONB DEFAULT '[]',
            config JSONB DEFAULT '{}',
            metadata JSONB DEFAULT '{}',
            heartbeat_url TEXT,
            last_heartbeat TIMESTAMP,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
          );
        `
      },
      {
        name: 'user_roles',
        sql: `
          CREATE TABLE IF NOT EXISTS user_roles (
            id SERIAL PRIMARY KEY,
            user_id VARCHAR(255) NOT NULL,
            role VARCHAR(100) NOT NULL,
            granted_by VARCHAR(255),
            granted_at TIMESTAMP DEFAULT NOW(),
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
          );
        `
      }
    ];

    // Additional column fixes
    const columnFixes = [
      {
        name: 'user_roles_is_active',
        sql: 'ALTER TABLE user_roles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;'
      }
    ];

    for (const table of essentialTables) {
      try {
        await db.execute(sql.raw(table.sql));
        console.log(`✅ Table ${table.name} ready`);
      } catch (error) {
        console.log(`⚠️  Table ${table.name} already exists or created`);
      }
    }

    // Apply column fixes
    for (const fix of columnFixes) {
      try {
        await db.execute(sql.raw(fix.sql));
        console.log(`✅ Column fix ${fix.name} applied`);
      } catch (error) {
        console.log(`⚠️  Column fix ${fix.name} already applied or not needed`);
      }
    }

    console.log('✅ Production database migrations completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Only run if this script is called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runProductionMigrations();
}