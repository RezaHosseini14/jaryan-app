# Jaryan

Enterprise-grade web platform for a cultural institute.

## Overview

Jaryan consists of:

1. **Public Website** — cultural content, events, articles
2. **Administration Dashboard** — internal operations management

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, TanStack Query, Redux Toolkit
- **Backend:** NestJS, Prisma, PostgreSQL, Redis, BullMQ
- **Infrastructure:** Docker, MinIO, Nginx

## Prerequisites

- Node.js 20+
- Docker and Docker Compose

## Quick Start

```bash
# Copy environment variables
cp .env.example .env

# Start infrastructure services
docker compose up -d postgres redis minio

# Install dependencies
npm install

# Run database migrations (syncs root .env into apps/backend/.env)
npm run db:migrate

# Seed development data
npm run db:seed

# Start development servers
npm run dev
```

Backend Prisma commands always load `apps/backend/.env`.
Root scripts run `env:sync` first so the root `.env` is copied there automatically.
If your shell has a system `DATABASE_URL`, the backend scripts override it with the project `.env`.

- Frontend (default Persian): http://localhost:3000/fa
- Frontend English: http://localhost:3000/en
- Frontend Arabic: http://localhost:3000/ar
- Backend API: http://localhost:4000/api/v1

## Development Credentials (dev only)

| Email | Password | Role |
|-------|----------|------|
| admin@jaryan.local | Admin123! | SUPER_ADMIN |
| manager@jaryan.local | Manager123! | EVENT_MANAGER |

## Project Structure

```
apps/frontend/     Next.js application
apps/backend/      NestJS API
packages/shared/   Shared types, validators, utilities
docs/              Project documentation
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start frontend and backend |
| `npm run build` | Build all workspaces |
| `npm run lint` | Lint all workspaces |
| `npm run test` | Run all tests |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:seed` | Seed database |

## Documentation

See [docs/](docs/) for architecture, API standards, and development guidelines.
