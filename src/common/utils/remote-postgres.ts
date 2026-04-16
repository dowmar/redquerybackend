import { Pool, QueryResultRow } from 'pg';

import type { ConnectionRecord } from '../types/connection.types';

export async function withRemotePool<T>(
  connection: ConnectionRecord,
  handler: (pool: Pool) => Promise<T>,
): Promise<T> {
  const pool = new Pool({
    host: connection.host,
    port: connection.port,
    user: connection.username,
    password: connection.password,
    database: connection.database_name,
    ssl: connection.ssl_enabled ? { rejectUnauthorized: false } : false,
    max: 1,
    idleTimeoutMillis: 5000,
    connectionTimeoutMillis: 5000,
  });

  try {
    return await handler(pool);
  } finally {
    await pool.end();
  }
}

export function mapPgColumns(row: QueryResultRow | undefined, fields: { name: string; dataTypeID: number }[]) {
  const valueMap = row ?? {};

  return fields.map((field) => ({
    name: field.name,
    type: typeof valueMap[field.name],
  }));
}
