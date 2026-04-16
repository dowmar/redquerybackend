import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';

import { ExplorerService } from './explorer.service';

@Controller('connections/:id')
export class ExplorerController {
  constructor(private readonly explorerService: ExplorerService) {}

  @Get('schemas')
  listSchemas(@Param('id') connectionId: string) {
    return this.explorerService.listSchemas(connectionId);
  }

  @Get('tables')
  listTables(@Param('id') connectionId: string, @Query('schema') schema?: string) {
    return this.explorerService.listTables(connectionId, schema || 'public');
  }

  @Get('tables/:table/columns')
  listColumns(@Param('id') connectionId: string, @Param('table') table: string, @Query('schema') schema?: string) {
    return this.explorerService.listColumns(connectionId, table, schema || 'public');
  }

  @Get('tables/:table/rows')
  previewRows(
    @Param('id') connectionId: string,
    @Param('table') table: string,
    @Query('schema') schema?: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.explorerService.previewRows(connectionId, table, schema || 'public', limit ?? 100);
  }
}
