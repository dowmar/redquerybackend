import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class CreateConnectionDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(1)
  host: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  port: number;

  @IsString()
  @MinLength(1)
  username: string;

  @IsString()
  password: string;

  @IsString()
  @MinLength(1)
  databaseName: string;

  @IsBoolean()
  sslEnabled: boolean;

  @IsOptional()
  @IsString()
  environment?: string;

  @IsOptional()
  @IsString()
  color?: string;
}
