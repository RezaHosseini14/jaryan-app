# Animations

## Purpose

Define animation and motion guidelines using Framer Motion.

## Principle

Animations should improve UX. Never animate for decoration only.

## Technology

Use Framer Motion for all animations.

## Duration

Keep animations fast:

| Duration | Usage |
|----------|-------|
| 150ms | Micro-interactions (hover, focus) |
| 200ms | Standard transitions |
| 300ms | Page transitions, modals |

Avoid long animations.

## What to Animate

Prefer animating:

- `opacity`
- `transform` (translate, scale)

Avoid animating when possible:

- `width`, `height`
- `top`, `left`

## Patterns

| Pattern | Guideline |
|---------|-----------|
| Page transitions | Subtle fade or slide — never block interaction |
| Hover effects | Lightweight — avoid excessive scaling |
| List items | Animate insertions and removals with layout animations |
| Loading | Prefer skeleton loading over large spinners |
| Modals | Animate open, close, and backdrop |

## Reduced Motion

Respect `prefers-reduced-motion`:

```typescript
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
```

Disable non-essential animations when reduced motion is preferred.

## Performance

Performance is more important than visual effects. Keep motion meaningful and lightweight.

## Related Documents

- [UI](./ui.md)
- [Performance](./performance.md)
- [Accessibility](./accessibility.md)
