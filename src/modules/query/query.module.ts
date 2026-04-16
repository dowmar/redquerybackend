import { Module } from '@nestjs/common';

import { ConnectionsModule } from '../connections/connections.module';
import { DatabaseModule } from '../database/database.module';
import { QueryController } from './query.controller';
import { QueryService } from './query.service';

@Module({
  imports: [DatabaseModule, ConnectionsModule],
  controllers: [QueryController],
  providers: [QueryService],
})
export class QueryModule {}
