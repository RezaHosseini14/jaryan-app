# Features

## Purpose

Define how frontend features are organized by business domain.

## Principle

Organize code by business feature, not by file type.

## Structure

```
features/
  auth/
    components/
    hooks/
    services/
    types/
  events/
    components/
    hooks/
    services/
    types/
  inventory/
  media/
  accounting/
```

## Feature Contents

Each feature folder contains everything needed for that domain:

| Folder | Contents |
|--------|----------|
| `components/` | Feature-specific UI components |
| `hooks/` | Feature-specific hooks (queries, mutations, form logic) |
| `services/` | API service functions |
| `types/` | Feature-specific TypeScript types |

## Data Flow

```
Feature Component
  ↓
Feature Hook (useEvents, useCreateEvent)
  ↓
Feature Service (events.service.ts)
  ↓
API
```

## Rules

- Feature code stays inside its feature folder
- Only truly shared code goes in top-level `components/`, `hooks/`, `services/`
- Never mix unrelated business domains in one feature
- Reuse shared UI components from the design system

## Related Documents

- [Components](./components.md)
- [React Query](./react-query.md)
- [Folder Structure](../architecture/folder-structure.md)
