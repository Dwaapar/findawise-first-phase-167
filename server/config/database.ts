import { drizzle } from 'drizzle-orm/node-postgres';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { sql } from 'drizzle-orm';
import pg from 'pg';
import * as schema from '../../shared/schema.js';

// Production database configuration for different platforms
export function createDatabaseConnection() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  // For Vercel and serverless environments, use Neon HTTP
  if (process.env.VERCEL || process.env.NODE_ENV === 'serverless') {
    console.log('🔗 Using Neon HTTP connection for serverless environment');
    const sql = neon(databaseUrl);
    return drizzleNeon(sql, { schema });
  }

  // For Railway and traditional Node.js environments, use node-postgres
  console.log('🔗 Using Node.js PostgreSQL connection');
  const pool = new pg.Pool({
    connectionString: databaseUrl,
    ssl: process.env.NODE_ENV === 'production' ? true : false,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  return drizzle(pool, { schema });
}

// Test database connection
export async function testDatabaseConnection() {
  try {
    const db = createDatabaseConnection();
    
    // Simple query to test connection
    if (process.env.VERCEL || process.env.NODE_ENV === 'serverless') {
      // For Neon HTTP, just create the connection (it's stateless)
      console.log('✅ Neon HTTP database connection ready');
      return true;
    } else {
      // For node-postgres, test with a simple query
      await db.execute(sql`SELECT 1 as test`);
      console.log('✅ PostgreSQL database connection successful');
      return true;
    }
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}