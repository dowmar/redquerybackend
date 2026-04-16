import { Module } from '@nestjs/common';

import { ConnectionsModule } from '../connections/connections.module';
import { ExplorerController } from './explorer.controller';
import { ExplorerService } from './explorer.service';

@Module({
  imports: [ConnectionsModule],
  controllers: [ExplorerController],
  providers: [ExplorerService],
})
export class ExplorerModule {}
