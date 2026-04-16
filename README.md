# RedQuery Backend

NestJS backend for the RedQuery mobile app. Phase 2B introduces a real backend foundation for PostgreSQL read-only workflows while keeping the existing mobile UI intact.

## Stack

- NestJS
- TypeScript
- PostgreSQL
- raw `pg`
- Railway deployment target

## Environment

Copy `backend/.env.example` to `.env` and fill in values.

## Scripts

```bash
npm install
npm run db:init
npm run start:dev
```

## Current endpoints

- `GET /api/health`

## Railway notes

- Set `DATABASE_URL`
- Set `PORT`
- Start command: `npm run start:prod`
- Build command: `npm run build`

## Security notes

- Stored connection passwords are currently plain text in the internal app database for shipping speed in Phase 2B.
- Phase 3 should replace this with proper encryption / secret-management before any production-grade rollout.
- Query safety restrictions will be enforced in the query module, not in the mobile client.
