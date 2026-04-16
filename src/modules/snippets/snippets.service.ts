import { Injectable } from '@nestjs/common';

import type { SnippetRecord } from '../../common/types/connection.types';
import { DatabaseService } from '../database/database.service';
import { CreateSnippetDto } from './dto/create-snippet.dto';

@Injectable()
export class SnippetsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async list() {
    const result = await this.databaseService.query<SnippetRecord>(
      `SELECT * FROM snippets ORDER BY updated_at DESC, created_at DESC`,
    );

    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      sql: row.sql,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async create(payload: CreateSnippetDto) {
    const result = await this.databaseService.query<SnippetRecord>(
      `
      INSERT INTO snippets (name, sql)
      VALUES ($1, $2)
      RETURNING *
      `,
      [payload.name, payload.sql],
    );

    const row = result.rows[0];

    return {
      id: row.id,
      name: row.name,
      sql: row.sql,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async remove(snippetId: string) {
    await this.databaseService.query(`DELETE FROM snippets WHERE id = $1`, [snippetId]);

    return { success: true };
  }
}
