# Task Manager Backend (TypeScript + Express + Prisma + PostgreSQL)

## Prerequisites
- Node.js 22+
- npm
- Docker (for local PostgreSQL)

## Setup
1. Copy env file:
   ```bash
   cp .env.example .env
   ```

2. Start PostgreSQL:
   ```bash
   docker compose up -d
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Generate Prisma client and run migrations:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

5. Seed sample data (optional):
   ```bash
   npm run db:seed
   ```

6. Start dev server:
   ```bash
   npm run dev
   ```

- Health check: http://localhost:4000/health
- Swagger docs: http://localhost:4000/docs
