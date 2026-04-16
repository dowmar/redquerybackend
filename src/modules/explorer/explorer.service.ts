import { Injectable } from '@nestjs/common';

import { withRemotePool } from '../../common/utils/remote-postgres';
import { ConnectionsService } from '../connections/connections.service';

@Injectable()
export class ExplorerService {
  constructor(private readonly connectionsService: ConnectionsService) {}

  async listSchemas(connectionId: string) {
    const connection = await this.connectionsService.getById(connectionId);

    return withRemotePool(connection, async (pool) => {
      const result = await pool.query<{ schema_name: string }>(
        `
        SELECT schema_name
        FROM information_schema.schemata
        WHERE schema_name NOT IN ('information_schema')
        ORDER BY schema_name
        `,
      );

      return result.rows.map((row) => ({ name: row.schema_name }));
    });
  }

  async listTables(connectionId: string, schema = 'public') {
    const connection = await this.connectionsService.getById(connectionId);

    return withRemotePool(connection, async (pool) => {
      const result = await pool.query<{
        table_name: string;
        row_estimate: string;
      }>(
        `
        SELECT c.relname AS table_name,
               COALESCE(c.reltuples, 0)::bigint::text AS row_estimate
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE c.relkind = 'r' AND n.nspname = $1
        ORDER BY c.relname
        `,
        [schema],
      );

      return result.rows.map((row) => ({ name: row.table_name, rows: row.row_estimate }));
    });
  }

  async listColumns(connectionId: string, table: string, schema = 'public') {
    const connection = await this.connectionsService.getById(connectionId);

    return withRemotePool(connection, async (pool) => {
      const result = await pool.query<{
        column_name: string;
        data_type: string;
        is_nullable: string;
      }>(
        `
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_schema = $1 AND table_name = $2
        ORDER BY ordinal_position
        `,
        [schema, table],
      );

      return result.rows.map((row) => ({
        name: row.column_name,
        type: row.data_type,
        nullable: row.is_nullable === 'YES',
      }));
    });
  }

  async previewRows(connectionId: string, table: string, schema = 'public', limit = 100) {
    const connection = await this.connectionsService.getById(connectionId);

    return withRemotePool(connection, async (pool) => {
      const safeLimit = Math.min(Math.max(limit, 1), 100);
      const sql = `SELECT * FROM "${schema}"."${table}" LIMIT ${safeLimit}`;
      const result = await pool.query(sql);

      return {
        columns: result.fields.map((field) => ({ name: field.name })),
        rows: result.rows.map((row) => result.fields.map((field) => String(row[field.name] ?? ''))),
        rowCount: result.rowCount ?? 0,
      };
    });
  }
}
