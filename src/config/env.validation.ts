type EnvShape = {
  PORT: number;
  NODE_ENV: string;
  APP_ORIGIN: string;
  DATABASE_URL: string;
  QUERY_PREVIEW_LIMIT: number;
  QUERY_PREVIEW_TIMEOUT_MS: number;
};

export function validateEnv(config: Record<string, unknown>): EnvShape {
  const port = Number(config.PORT ?? 3000);
  const queryPreviewLimit = Number(config.QUERY_PREVIEW_LIMIT ?? 100);
  const queryPreviewTimeoutMs = Number(config.QUERY_PREVIEW_TIMEOUT_MS ?? 10000);

  if (!config.DATABASE_URL || typeof config.DATABASE_URL !== 'string') {
    throw new Error('DATABASE_URL is required');
  }

  if (Number.isNaN(port) || port <= 0) {
    throw new Error('PORT must be a valid positive number');
  }

  if (Number.isNaN(queryPreviewLimit) || queryPreviewLimit <= 0) {
    throw new Error('QUERY_PREVIEW_LIMIT must be a valid positive number');
  }

  if (Number.isNaN(queryPreviewTimeoutMs) || queryPreviewTimeoutMs <= 0) {
    throw new Error('QUERY_PREVIEW_TIMEOUT_MS must be a valid positive number');
  }

  return {
    PORT: port,
    NODE_ENV: String(config.NODE_ENV ?? 'development'),
    APP_ORIGIN: String(config.APP_ORIGIN ?? 'http://localhost:8081'),
    DATABASE_URL: config.DATABASE_URL,
    QUERY_PREVIEW_LIMIT: queryPreviewLimit,
    QUERY_PREVIEW_TIMEOUT_MS: queryPreviewTimeoutMs,
  };
}
