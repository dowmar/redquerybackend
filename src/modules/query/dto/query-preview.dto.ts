import { IsString, MinLength } from 'class-validator';

export class QueryPreviewDto {
  @IsString()
  @MinLength(1)
  connectionId: string;

  @IsString()
  @MinLength(1)
  sql: string;
}
