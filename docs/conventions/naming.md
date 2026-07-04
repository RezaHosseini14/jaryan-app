# Naming

## Purpose

Define naming conventions across the Jaryan project for consistency and readability.

## General Principle

Use clear, descriptive names. Never abbreviate unless universally understood.

## Variables

Use `camelCase`.

Examples: `userProfile`, `eventDate`, `inventoryItem`

## Types / Interfaces

Use `PascalCase`.

Object interfaces must always start with `I`:

| Correct | Incorrect |
|---------|-----------|
| `IUser` | `User` |
| `IEvent` | `Event` |
| `IMedia` | `Media` |

Examples: `IUser`, `IEvent`, `IMedia`, `IPaginatedResponse`

Use `type` without the `I` prefix only for unions and aliases:

Examples: `EventStatus`, `ThemeMode`

## Components

Use `PascalCase`.

Examples: `CreateEventForm`, `InventoryTable`, `UserAvatar`

## Hooks

Always start with `use`.

Examples: `useLogin`, `useEvents`, `useInventory`

## Services

Use `feature.service.ts` naming.

Examples: `auth.service.ts`, `events.service.ts`

## Files

Use `kebab-case`.

Examples: `create-event-form.tsx`, `event-card.tsx`, `auth.service.ts`

## Constants

Use `UPPER_SNAKE_CASE`.

Examples: `MAX_UPLOAD_SIZE`, `ACCESS_TOKEN_KEY`

## Boolean Variables

Always begin with `is`, `has`, `can`, or `should`.

Examples: `isLoading`, `hasPermission`, `canEdit`, `shouldRefresh`

## Names to Avoid

Do not use generic names such as:

- `data`
- `item`
- `temp`
- `obj`
- `value`
- `test`
- `newData`

Choose names that describe intent. Prefer long, clear names over short, unclear ones.

## Related Documents

- [TypeScript](./typescript.md)
- [Folder Rules](./folder-rules.md)
