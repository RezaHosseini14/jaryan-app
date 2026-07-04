# Folder Rules

## Purpose

Define where code files belong in the project structure.

## Core Rule

**Organize by business feature, not by file type.**

## Frontend

Place code inside the appropriate feature folder:

```
features/
  auth/           # Authentication UI, hooks, services
  events/         # Event management
  inventory/      # Inventory management
  media/          # Media upload and display
```

Shared code that is truly cross-feature belongs in:

- `components/` — design system and reusable UI
- `services/` — shared API client configuration
- `hooks/` — shared hooks
- `lib/` — utilities

## Backend

Place code inside the appropriate feature module:

```
src/features/
  auth/
  events/
  inventory/
  media/
```

Cross-cutting concerns belong in `src/shared/`:

- Guards, interceptors, filters
- Global pipes and decorators

## Before Creating a New File

1. Search for an existing implementation.
2. If one exists, extend or reuse it.
3. If not, place the file in the correct feature folder.
4. Never create random folders.

## File Size

Prefer small, focused files. Split files larger than approximately 300–500 lines.

## Related Documents

- [Folder Structure](../architecture/folder-structure.md)
- [Naming](./naming.md)
- [Module Boundaries](../architecture/module-boundaries.md)
