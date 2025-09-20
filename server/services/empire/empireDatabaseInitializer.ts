/**
 * EMPIRE DATABASE INITIALIZER
 * Auto-creates, heals, and validates all database schemas
 */

import { db } from '../../db';

export class EmpireDatabaseInitializer {
  
  /**
   * Initialize all empire database tables with proper indexes and relationships
   */
  async initializeDatabase(): Promise<void> {
    console.log('[DATABASE] Empire database initialization starting...');
    
    try {
      // Ensure all core tables are created
      await this.ensureCoreTablesExist();
      
      // Create critical indexes for performance
      await this.createCriticalIndexes();
      
      // Validate foreign key relationships
      await this.validateRelationships();
      
      console.log('[DATABASE] Empire database initialization completed successfully');
    } catch (error) {
      console.error('[DATABASE] Empire database initialization failed:', error);
      throw error;
    }
  }

  /**
   * Ensure all core empire tables exist
   */
  private async ensureCoreTablesExist(): Promise<void> {
    const coreTableChecks = [
      this.ensureUsersTable(),
      this.ensureUserSessionsTable(),
      this.ensureBehaviorEventsTable(),
      this.ensureQuizResultsTable(),
      this.ensureAffiliateNetworksTable(),
      this.ensureNeuronRegistrationsTable(),
      this.ensureEmpireConfigTable(),
      this.ensureTrafficSourcesTable(),
      this.ensureGrowthMetricsTable(),
      this.ensureAiToolsTable(),
    ];

    await Promise.all(coreTableChecks);
  }

  /**
   * Create critical database indexes for performance
   */
  private async createCriticalIndexes(): Promise<void> {
    const indexQueries = [
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_sessions_session_id ON user_sessions(session_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_events_session_id ON behavior_events(session_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_events_timestamp ON behavior_events(timestamp);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_quiz_results_session_id ON quiz_results(session_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_empire_config_key ON empire_config(config_key);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_empire_config_category ON empire_config(category);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_traffic_sources_session_id ON traffic_sources(session_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_growth_metrics_type_period ON growth_metrics(metric_type, period_start);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_tools_category ON ai_tools(category);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_neuron_registrations_neuron_id ON neuron_registrations(neuron_id);',
    ];

    for (const query of indexQueries) {
      try {
        await db.execute(sql.raw(query));
      } catch (error) {
        // Index might already exist, continue
        console.log(`[DATABASE] Index creation skipped: ${error.message}`);
      }
    }
  }

  /**
   * Validate critical foreign key relationships
   */
  private async validateRelationships(): Promise<void> {
    // Check for orphaned records and clean them up
    const validationQueries = [
      'DELETE FROM behavior_events WHERE session_id NOT IN (SELECT session_id FROM user_sessions);',
      'DELETE FROM quiz_results WHERE session_id NOT IN (SELECT session_id FROM user_sessions);',
    ];

    for (const query of validationQueries) {
      try {
        await db.execute(sql.raw(query));
      } catch (error) {
        console.log(`[DATABASE] Relationship validation: ${error.message}`);
      }
    }
  }

  // Individual table creation methods
  private async ensureUsersTable(): Promise<void> {
    await db.execute(sql.raw(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `));
  }

  private async ensureUserSessionsTable(): Promise<void> {
    await db.execute(sql.raw(`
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
    `));
  }

  private async ensureBehaviorEventsTable(): Promise<void> {
    await db.execute(sql.raw(`
      CREATE TABLE IF NOT EXISTS behavior_events (
        id SERIAL PRIMARY KEY,
        session_id VARCHAR(255) NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        event_data JSONB,
        page_slug VARCHAR(255),
        timestamp TIMESTAMP DEFAULT NOW() NOT NULL,
        user_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `));
  }

  private async ensureQuizResultsTable(): Promise<void> {
    await db.execute(sql.raw(`
      CREATE TABLE IF NOT EXISTS quiz_results (
        id SERIAL PRIMARY KEY,
        session_id VARCHAR(255) NOT NULL,
        quiz_id VARCHAR(255) NOT NULL,
        answers JSONB NOT NULL,
        score INTEGER NOT NULL,
        personality VARCHAR(100),
        recommendations JSONB,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `));
  }

  private async ensureAffiliateNetworksTable(): Promise<void> {
    await db.execute(sql.raw(`
      CREATE TABLE IF NOT EXISTS affiliate_networks (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(100) NOT NULL UNIQUE,
        api_endpoint TEXT,
        api_key TEXT,
        commission_rate REAL DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `));
  }

  private async ensureNeuronRegistrationsTable(): Promise<void> {
    await db.execute(sql.raw(`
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
    `));
  }

  private async ensureEmpireConfigTable(): Promise<void> {
    await db.execute(sql.raw(`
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
    `));
  }

  private async ensureTrafficSourcesTable(): Promise<void> {
    await db.execute(sql.raw(`
      CREATE TABLE IF NOT EXISTS traffic_sources (
        id SERIAL PRIMARY KEY,
        session_id VARCHAR(255),
        user_id VARCHAR(255),
        source VARCHAR(100) NOT NULL,
        medium VARCHAR(100),
        campaign VARCHAR(255),
        content VARCHAR(255),
        term VARCHAR(255),
        referrer TEXT,
        landing_page TEXT,
        user_agent TEXT,
        ip_address VARCHAR(45),
        country VARCHAR(100),
        region VARCHAR(100),
        city VARCHAR(100),
        device VARCHAR(100),
        browser VARCHAR(100),
        os VARCHAR(100),
        timestamp TIMESTAMP DEFAULT NOW(),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `));
  }

  private async ensureGrowthMetricsTable(): Promise<void> {
    await db.execute(sql.raw(`
      CREATE TABLE IF NOT EXISTS growth_metrics (
        id SERIAL PRIMARY KEY,
        metric_type VARCHAR(100) NOT NULL,
        metric_name VARCHAR(255) NOT NULL,
        value REAL NOT NULL,
        previous_value REAL,
        change_percent REAL,
        dimension VARCHAR(100),
        dimension_value VARCHAR(255),
        period VARCHAR(50) NOT NULL,
        period_start TIMESTAMP NOT NULL,
        period_end TIMESTAMP NOT NULL,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `));
  }

  private async ensureAiToolsTable(): Promise<void> {
    await db.execute(sql.raw(`
      CREATE TABLE IF NOT EXISTS ai_tools (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        is_active BOOLEAN DEFAULT true,
        metadata JSONB,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `));
  }
}

export const empireDatabaseInitializer = new EmpireDatabaseInitializer();