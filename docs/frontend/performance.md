# Performance

## Purpose

Define frontend performance optimization standards.

## Principle

Performance is a feature. Optimize only when it improves user experience.

## Server Components

- Prefer Server Components to reduce client-side JavaScript
- Fetch data on the server when possible
- Use TanStack Query hydration for seamless client takeover

## Code Splitting

- Lazy load heavy components with `dynamic()` imports
- Split large feature modules
- Avoid importing entire libraries when only one function is needed

## Images

- Always use `next/image` with appropriate `width`, `height`, and `sizes`
- Serve optimized formats (WebP, AVIF)
- Use lazy loading for below-the-fold images

## Rendering

- Avoid unnecessary re-renders
- Memoize expensive computations only when measured as necessary
- Virtualize very large lists (1000+ items)
- Avoid expensive computations inside render functions

## React Query

- Configure `staleTime` intentionally to reduce refetches
- Avoid duplicate requests with proper query keys
- Prefetch likely next pages

## Bundle Size

- Analyze bundle with `@next/bundle-analyzer`
- Tree-shake unused exports
- Lazy load Framer Motion animations

## Monitoring

Measure performance before optimizing. Do not guess bottlenecks.

## Related Documents

- [React Query](./react-query.md)
- [App Router](./app-router.md)
- [Animations](./animations.md)
