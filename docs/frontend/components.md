# Components

## Purpose

Define component standards for the Jaryan frontend.

## Principles

- Keep components small and focused
- One responsibility per component
- Prefer composition over duplication
- Extract reusable UI into the design system

## Component Types

| Type | Location | Purpose |
|------|----------|---------|
| Feature components | `features/{domain}/components/` | Business-specific UI |
| Shared UI | `components/ui/` | Design system primitives |
| Layout components | `components/layout/` | Page structure |

## Server vs Client

- Default to Server Components
- Add `'use client'` only when interaction is required
- Keep Client Components as small as possible — push logic to hooks

## Structure

```typescript
type EventCardProps = {
  event: IEvent;
};

export function EventCard({ event }: EventCardProps) {
  return (
    <article>
      <h2>{event.title}</h2>
      <p>{event.summary}</p>
    </article>
  );
}
```

## Rules

- Components are presentational — business logic belongs in hooks or services
- Never call APIs directly inside components
- Props should be typed explicitly
- Prefer named exports
- Split large components (target under 300 lines)

## Empty, Loading, and Error States

Every page component should support:

- **Empty state** — when no data exists
- **Loading state** — skeleton or spinner during fetch
- **Error state** — friendly error message with retry option

## Related Documents

- [Features](./features.md)
- [UI](./ui.md)
- [Accessibility](./accessibility.md)
