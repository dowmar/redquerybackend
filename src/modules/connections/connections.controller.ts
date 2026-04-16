import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';

import { CreateConnectionDto } from './dto/create-connection.dto';
import { UpdateConnectionDto } from './dto/update-connection.dto';
import { ConnectionsService } from './connections.service';

@Controller('connections')
export class ConnectionsController {
  constructor(private readonly connectionsService: ConnectionsService) {}

  @Get()
  list() {
    return this.connectionsService.list();
  }

  @Post()
  create(@Body() payload: CreateConnectionDto) {
    return this.connectionsService.create(payload);
  }

  @Patch(':id')
  update(@Param('id') connectionId: string, @Body() payload: UpdateConnectionDto) {
    return this.connectionsService.update(connectionId, payload);
  }

  @Delete(':id')
  remove(@Param('id') connectionId: string) {
    return this.connectionsService.remove(connectionId);
  }

  @Post(':id/test')
  test(@Param('id') connectionId: string) {
    return this.connectionsService.test(connectionId);
  }
}
