# Folder Structure

## Purpose

Define how code is organized across the monorepo so contributors place new files in the correct location.

## Principle

**Organize by business feature, not by file type.**

Good:

```
features/
  auth/
  events/
  inventory/
```

Bad:

```
components/
services/
hooks/
utils/
```

when these folders contain unrelated business domains.

## Frontend (`apps/frontend`)

```
apps/frontend/
  app/                  # Next.js App Router pages and layouts
  features/             # Business features (auth, events, inventory, ...)
  components/           # Shared UI components (design system)
  services/             # API service layer
  hooks/                # Shared hooks
  lib/                  # Utilities and configuration
  types/                # Shared frontend types
```

Place feature-specific code inside its feature folder. Only truly shared code belongs in top-level shared folders.

## Backend (`apps/backend`)

```
apps/backend/
  src/
    features/           # Business modules (events, inventory, auth, ...)
    shared/             # Cross-cutting concerns (guards, interceptors, filters)
    config/             # Application configuration
  prisma/
    schema.prisma       # Database schema
    migrations/         # Database migrations
```

Each feature module contains:

- `*.module.ts`
- `*.controller.ts`
- `*.service.ts`
- `*.repository.ts`
- `dto/`
- `validators/`

## Shared Packages

Reusable logic that spans frontend and backend belongs in shared packages:

- Helper functions
- Types
- Validation schemas

Never duplicate shared code across apps.

## File Naming

- Files: `kebab-case` (e.g. `create-event-form.tsx`, `auth.service.ts`)
- Components: `PascalCase` (e.g. `CreateEventForm`)
- Hooks: `use` prefix (e.g. `useEvents`)
- Services: `feature.service.ts` (e.g. `events.service.ts`)

## File Size

Prefer small, focused files. Split files larger than approximately 300–500 lines unless there is a strong reason not to.

## Related Documents

- [Architecture](./architecture.md)
- [Module Boundaries](./module-boundaries.md)
- [Folder Rules](../conventions/folder-rules.md)
- [Naming](../conventions/naming.md)
