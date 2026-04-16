import { Body, Controller, Post } from '@nestjs/common';

import { QueryPreviewDto } from './dto/query-preview.dto';
import { QueryService } from './query.service';

@Controller('query')
export class QueryController {
  constructor(private readonly queryService: QueryService) {}

  @Post('preview')
  preview(@Body() payload: QueryPreviewDto) {
    return this.queryService.preview(payload);
  }
}
