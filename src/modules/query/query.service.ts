import { BadGatewayException, GatewayTimeoutException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { QueryHistoryRecord } from '../../common/types/connection.types';
import { mapPgColumns, withRemotePool } from '../../common/utils/remote-postgres';
import { ConnectionsService } from '../connections/connections.service';
import { DatabaseService } from '../database/database.service';
import { QueryPreviewDto } from './dto/query-preview.dto';
import { assertSafeReadOnlyQuery, buildLimitedQuery } from './query-safety';

@Injectable()
export class QueryService {
  constructor(
    private readonly connectionsService: ConnectionsService,
    private readonly databaseService: DatabaseService,
    private readonly configService: ConfigService,
  ) {}

  async preview(payload: QueryPreviewDto) {
    assertSafeReadOnlyQuery(payload.sql);

    const connection = await this.connectionsService.getById(payload.connectionId);
    const hardLimit = this.configService.get<number>('QUERY_PREVIEW_LIMIT', 100);
    const timeoutMs = this.configService.get<number>('QUERY_PREVIEW_TIMEOUT_MS', 10000);
    const sql = buildLimitedQuery(payload.sql, hardLimit);

    const startedAt = Date.now();

    try {
      const result = await withRemotePool(connection, async (pool) => {
        await pool.query(`SET statement_timeout TO ${timeoutMs}`);
        return pool.query(sql);
      });

      const response = {
        columns: mapPgColumns(result.rows[0], result.fields),
        rows: result.rows.map((row) => result.fields.map((field) => String(row[field.name] ?? ''))),
        rowCount: result.rowCount ?? 0,
        truncated: (result.rowCount ?? 0) >= hardLimit,
        executionTimeMs: Date.now() - startedAt,
      };

      await this.databaseService.query<QueryHistoryRecord>(
        `
        INSERT INTO query_history (connection_id, query, status, row_count, execution_time_ms, truncated)
        VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [payload.connectionId, payload.sql, 'success', response.rowCount, response.executionTimeMs, response.truncated],
      );

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Query preview failed';
      const duration = Date.now() - startedAt;

      await this.databaseService.query(
        `
        INSERT INTO query_history (connection_id, query, status, row_count, execution_time_ms, truncated, error_message)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        `,
        [payload.connectionId, payload.sql, 'error', 0, duration, false, message],
      );

      if (message.toLowerCase().includes('statement timeout')) {
        throw new GatewayTimeoutException('Query preview timed out');
      }

      throw new BadGatewayException(message);
    }
  }
}
