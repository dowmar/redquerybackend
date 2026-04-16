import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';

import { DATABASE_POOL } from './database.constants';

export const DatabaseProvider: Provider[] = [
  {
    provide: DATABASE_POOL,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
      return new Pool({
        connectionString: configService.getOrThrow<string>('DATABASE_URL'),
        max: 10,
        ssl: false,
      });
    },
  },
];
