import { Pool } from 'pg';
import { readConfig } from './config.ts';

export function createPool(connectionString: string) {
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 5000, statement_timeout: 5000 });
  pool.on('error', () => {
    console.error('An idle PostgreSQL connection failed.');
  });
  return pool;
}

let pool: Pool | undefined;

export function getPool() {
  pool ??= createPool(readConfig(process.env).databaseUrl);
  return pool;
}
