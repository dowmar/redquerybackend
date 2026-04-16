import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

@Injectable()
export class HealthService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getHealth() {
    const database = await this.databaseService.healthCheck();

    return {
      status: 'ok',
      database,
      timestamp: new Date().toISOString(),
    };
  }
}
