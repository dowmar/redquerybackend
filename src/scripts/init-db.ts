import { config } from 'dotenv';
import { Pool } from 'pg';

import { databaseSchemaSql } from '../common/database-schema';

config();

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required');
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });

  try {
    await pool.query(databaseSchemaSql);
    console.log('Database schema initialized');
  } finally {
    await pool.end();
  }
}

void main();
