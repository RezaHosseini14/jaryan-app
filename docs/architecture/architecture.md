# Architecture

## Purpose

Define the high-level architecture of the Jaryan platform so every contributor understands how the system is organized, how layers interact, and where new code belongs.

## Overview

Jaryan is an enterprise-grade web platform for a cultural institute. It consists of:

1. **Public Website** — introduces the institute and publishes cultural content (events, galleries, articles, videos, podcasts, announcements).
2. **Administration Dashboard** — used internally to manage users, content, accounting, inventory, and institute resources.

The platform is designed for long-term maintainability. Readability, scalability, and consistency take priority over short-term convenience.

## Tech Stack

### Frontend

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- TanStack Query
- Redux Toolkit
- React Hook Form
- Zod
- Axios
- Framer Motion

### Backend

- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis
- BullMQ
- JWT Authentication

### Infrastructure

- Docker
- Docker Compose
- MinIO
- Nginx

## Core Principles

- **Feature-first organization** — code is grouped by business domain, not by file type.
- **Separation of concerns** — each layer has a single responsibility.
- **No duplication** — search for existing implementations before writing new code.
- **Simple and modular** — avoid unnecessary abstractions.
- **Downward dependencies** — UI → Feature → Service → Repository → Database.

## Layer Responsibilities

| Layer | Responsibility |
|-------|----------------|
| UI | Rendering only |
| Business Logic | Application behavior |
| API Layer | Communication |
| Database Layer | Persistence |

Never mix responsibilities across layers.

## State Management

| Data Type | Tool |
|-----------|------|
| Server data | TanStack Query |
| Client state | Redux Toolkit (only when necessary) |
| Local UI state | React `useState` |

Do not mix these responsibilities.

## Security

- Never trust user input.
- Validate everything.
- Authorize every protected action.
- Never expose sensitive information.
- Never hardcode secrets.

## Performance

- Avoid unnecessary rendering and duplicate API requests.
- Lazy load large modules.
- Optimize expensive computations.
- Cache where appropriate.

## Documentation

When creating or changing architecture, update the relevant documentation. Architecture documentation is part of the implementation.

## Related Documents

- [Backend](./backend.md)
- [Frontend](./frontend.md)
- [Folder Structure](./folder-structure.md)
- [Module Boundaries](./module-boundaries.md)
- [Deployment](./deployment.md)
