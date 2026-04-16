import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';

import { CreateSnippetDto } from './dto/create-snippet.dto';
import { SnippetsService } from './snippets.service';

@Controller('snippets')
export class SnippetsController {
  constructor(private readonly snippetsService: SnippetsService) {}

  @Get()
  list() {
    return this.snippetsService.list();
  }

  @Post()
  create(@Body() payload: CreateSnippetDto) {
    return this.snippetsService.create(payload);
  }

  @Delete(':id')
  remove(@Param('id') snippetId: string) {
    return this.snippetsService.remove(snippetId);
  }
}
