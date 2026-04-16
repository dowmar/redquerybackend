import { Injectable, NotFoundException } from '@nestjs/common';

import type { ConnectionRecord } from '../../common/types/connection.types';
import { withRemotePool } from '../../common/utils/remote-postgres';
import { DatabaseService } from '../database/database.service';
import { CreateConnectionDto } from './dto/create-connection.dto';
import { UpdateConnectionDto } from './dto/update-connection.dto';

@Injectable()
export class ConnectionsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async list() {
    const result = await this.databaseService.query<ConnectionRecord>(
      `SELECT * FROM connections ORDER BY updated_at DESC, created_at DESC`,
    );

    return result.rows.map((row) => this.toResponse(row));
  }

  async getById(connectionId: string) {
    const result = await this.databaseService.query<ConnectionRecord>(
      `SELECT * FROM connections WHERE id = $1 LIMIT 1`,
      [connectionId],
    );

    const connection = result.rows[0];

    if (!connection) {
      throw new NotFoundException('Connection not found');
    }

    return connection;
  }

  async create(payload: CreateConnectionDto) {
    const result = await this.databaseService.query<ConnectionRecord>(
      `
      INSERT INTO connections (name, host, port, username, password, database_name, ssl_enabled, environment, color)
      VALUES ($1, $2, $3, $4, $5, $6, $7, NULLIF($8, ''), NULLIF($9, ''))
      RETURNING *
      `,
      [
        payload.name,
        payload.host,
        payload.port,
        payload.username,
        payload.password,
        payload.databaseName,
        payload.sslEnabled,
        payload.environment ?? '',
        payload.color ?? '',
      ],
    );

    return this.toResponse(result.rows[0]);
  }

  async update(connectionId: string, payload: UpdateConnectionDto) {
    const current = await this.getById(connectionId);
    const next = {
      name: payload.name ?? current.name,
      host: payload.host ?? current.host,
      port: payload.port ?? current.port,
      username: payload.username ?? current.username,
      password: payload.password ?? current.password,
      databaseName: payload.databaseName ?? current.database_name,
      sslEnabled: payload.sslEnabled ?? current.ssl_enabled,
      environment: payload.environment ?? current.environment ?? '',
      color: payload.color ?? current.color ?? '',
    };

    const result = await this.databaseService.query<ConnectionRecord>(
      `
      UPDATE connections
      SET name = $2,
          host = $3,
          port = $4,
          username = $5,
          password = $6,
          database_name = $7,
          ssl_enabled = $8,
          environment = NULLIF($9, ''),
          color = NULLIF($10, ''),
          updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [
        connectionId,
        next.name,
        next.host,
        next.port,
        next.username,
        next.password,
        next.databaseName,
        next.sslEnabled,
        next.environment,
        next.color,
      ],
    );

    return this.toResponse(result.rows[0]);
  }

  async remove(connectionId: string) {
    await this.getById(connectionId);

    await this.databaseService.query(`DELETE FROM connections WHERE id = $1`, [connectionId]);

    return { success: true };
  }

  async test(connectionId: string) {
    const connection = await this.getById(connectionId);

    const result = await withRemotePool(connection, async (pool) => {
      const startedAt = Date.now();
      const ping = await pool.query<{ current_database: string }>('SELECT current_database()');

      return {
        success: true,
        databaseName: ping.rows[0]?.current_database ?? connection.database_name,
        latencyMs: Date.now() - startedAt,
      };
    });

    return result;
  }

  private toResponse(row: ConnectionRecord) {
    return {
      id: row.id,
      name: row.name,
      host: row.host,
      port: row.port,
      username: row.username,
      password: row.password,
      databaseName: row.database_name,
      sslEnabled: row.ssl_enabled,
      environment: row.environment,
      color: row.color,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
