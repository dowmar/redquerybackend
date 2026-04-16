import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { validateEnv } from './config/env.validation';
import { ConnectionsModule } from './modules/connections/connections.module';
import { DatabaseModule } from './modules/database/database.module';
import { ExplorerModule } from './modules/explorer/explorer.module';
import { HealthModule } from './modules/health/health.module';
import { HistoryModule } from './modules/history/history.module';
import { QueryModule } from './modules/query/query.module';
import { SnippetsModule } from './modules/snippets/snippets.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      expandVariables: true,
      validate: validateEnv,
    }),
    DatabaseModule,
    HealthModule,
    ConnectionsModule,
    QueryModule,
    ExplorerModule,
    HistoryModule,
    SnippetsModule,
  ],
})
export class AppModule {}
