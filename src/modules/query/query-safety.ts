import { BadRequestException } from '@nestjs/common';

const forbiddenPatterns = [
  /\binsert\b/i,
  /\bupdate\b/i,
  /\bdelete\b/i,
  /\bdrop\b/i,
  /\balter\b/i,
  /\bcreate\b/i,
  /\btruncate\b/i,
  /\bgrant\b/i,
  /\brevoke\b/i,
  /\bcopy\b/i,
];

export function assertSafeReadOnlyQuery(sql: string) {
  const trimmed = sql.trim();

  if (!/^select\b/i.test(trimmed)) {
    throw new BadRequestException('Only SELECT queries are allowed in preview mode');
  }

  if (trimmed.split(';').filter((segment) => segment.trim().length > 0).length > 1) {
    throw new BadRequestException('Multiple statements are not allowed');
  }

  for (const pattern of forbiddenPatterns) {
    if (pattern.test(trimmed)) {
      throw new BadRequestException('Dangerous SQL keywords are not allowed');
    }
  }
}

export function buildLimitedQuery(sql: string, limit: number) {
  const normalized = sql.trim().replace(/;$/, '');

  if (/\blimit\s+\d+\s*$/i.test(normalized)) {
    return normalized;
  }

  return `${normalized} LIMIT ${limit}`;
}
