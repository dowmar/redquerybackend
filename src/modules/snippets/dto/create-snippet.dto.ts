import { IsString, MinLength } from 'class-validator';

export class CreateSnippetDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @MinLength(1)
  sql: string;
}
