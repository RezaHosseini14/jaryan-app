# TypeScript

## Purpose

Define TypeScript standards used across the entire Jaryan project.

## General Rules

- Use TypeScript for every file. Never use JavaScript.
- Assume strict mode is enabled.
- Never ignore compiler errors or disable type checking.

## Types

Prefer `interface` over `type` for object shapes.

Always prefix interfaces with `I`:

| Correct | Incorrect |
|---------|-----------|
| `IUser` | `User` |
| `IEvent` | `Event` |
| `IMedia` | `Media` |

Rules:

- Always export shared interfaces
- Keep feature-specific interfaces close to their feature
- Prefer `readonly` properties on interfaces whenever possible

Use `type` only for:

- unions
- intersections
- mapped / utility types
- primitive aliases
- function type aliases when an interface is not a better fit

```typescript
interface IUser {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
}

type EventStatus = 'draft' | 'published' | 'archived';
type TResponse<TData> = IApiResponse<TData>;
```

## Avoiding `any`

Never use `any`. Prefer:

- `unknown`
- Generic types
- Union types
- Discriminated unions

## Functions

- Always type parameters.
- Always type return values when exported.
- Keep functions small and focused.

## Objects

- Prefer `readonly` whenever possible.
- Avoid mutable shared state.

## Enums

Prefer union types over enums unless interoperability requires enums.

```typescript
type EventStatus = 'draft' | 'published' | 'archived';
```

## Naming

| Category | Convention | Example |
|----------|-----------|---------|
| Interfaces | PascalCase with `I` prefix | `IUser`, `IEvent`, `IMedia` |
| Generic types | T prefix | `TData`, `TError`, `TResponse` |
| Union / alias types | PascalCase | `EventStatus`, `ThemeMode` |

## Imports

Use type-only imports whenever possible:

```typescript
import type { IUser } from './types';
```

## Null Handling

Handle `null` and `undefined` explicitly. Never assume values exist.

## Errors

Create typed error models. Avoid throwing raw strings.

## Related Documents

- [Naming](./naming.md)
- [Imports](./imports.md)
