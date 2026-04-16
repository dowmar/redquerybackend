import { Injectable } from '@nestjs/common';

import type { QueryHistoryRecord } from '../../common/types/connection.types';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class HistoryService {
  constructor(private readonly databaseService: DatabaseService) {}

  async list() {
    const result = await this.databaseService.query<QueryHistoryRecord>(
      `SELECT * FROM query_history ORDER BY created_at DESC LIMIT 100`,
    );

    return result.rows.map((row) => ({
      id: row.id,
      connectionId: row.connection_id,
      query: row.query,
      status: row.status,
      rowCount: row.row_count,
      executionTimeMs: row.execution_time_ms,
      truncated: row.truncated,
      errorMessage: row.error_message,
      createdAt: row.created_at,
    }));
  }
}
