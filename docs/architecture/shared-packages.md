# Shared Packages

## Purpose

Describe how reusable code is shared across the monorepo to prevent duplication.

## Principle

Reusable logic belongs in shared packages. Never duplicate helper functions, types, or validation logic across apps.

## What Belongs in Shared Packages

| Category | Examples |
|----------|----------|
| Types | `IUser`, `IEvent`, `IPaginatedResponse` |
| Validation schemas | Zod schemas shared between frontend and backend |
| Constants | Permission names, status enums, configuration keys |
| Utilities | Date formatting, slug generation, pagination helpers |

## What Does Not Belong in Shared Packages

- Business logic (belongs in feature services)
- UI components (belongs in the frontend design system)
- Database queries (belongs in repositories)
- Framework-specific code tied to one app

## Package Structure

```
packages/
  shared/               # Cross-app shared code
    types/
    validators/
    constants/
    utils/
```

## Usage Rules

1. **Import from shared packages** — never copy-paste shared code into apps.
2. **Keep packages focused** — one package per concern, not one giant shared folder.
3. **Version carefully** — breaking changes in shared packages affect all consumers.
4. **Type-only imports** — use `import type` when importing types only.

## Frontend Aliases

Prefer internal aliases over deep relative imports:

- `@/features`
- `@/components`
- `@/services`

## Backend Imports

Group imports in this order:

1. NestJS / Node
2. External libraries
3. Shared packages
4. Internal aliases
5. Relative imports
6. Type imports

Separate groups with one blank line.

## Related Documents

- [Folder Structure](./folder-structure.md)
- [Module Boundaries](./module-boundaries.md)
- [Imports](../conventions/imports.md)
- [TypeScript](../conventions/typescript.md)
