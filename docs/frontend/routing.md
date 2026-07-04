# Routing

## Purpose

Define routing conventions for the Jaryan frontend.

## Locale Prefix

All routes are prefixed with a locale segment.

Supported locales: `fa`, `en`, `ar`.

Default locale: `fa`.

```
/{locale}/...
```

Root `/` redirects to `/fa`.

See [i18n](./i18n.md) for full internationalization rules.

## Route Groups

| Group | URL Prefix | Purpose |
|-------|-----------|---------|
| `(public)` | `/{locale}` | Public website |
| `(dashboard)` | `/{locale}/dashboard` | Administration panel |

Route groups organize code without affecting URL paths beyond the locale prefix.

## Public Routes

| Route | Page |
|-------|------|
| `/{locale}` | Home page |
| `/{locale}/events` | Events listing |
| `/{locale}/events/[slug]` | Event detail |
| `/{locale}/articles` | Articles listing |
| `/{locale}/articles/[slug]` | Article detail |
| `/{locale}/about` | About the institute |
| `/{locale}/login` | Login |

## Dashboard Routes

| Route | Page |
|-------|------|
| `/{locale}/dashboard` | Dashboard home |
| `/{locale}/dashboard/events` | Event management |
| `/{locale}/dashboard/inventory` | Inventory management |
| `/{locale}/dashboard/accounting` | Financial management |
| `/{locale}/dashboard/settings` | Institute settings |

## Dynamic Routes

Use `[locale]`, `[slug]`, or `[id]` for dynamic segments:

```
app/[locale]/(public)/events/[slug]/page.tsx
app/[locale]/(dashboard)/dashboard/inventory/[id]/page.tsx
```

## Middleware

Middleware handles locale resolution and authentication:

```typescript
export function middleware(request: NextRequest) {
  // 1. Redirect / to /fa
  // 2. Validate locale segment
  // 3. Redirect unauthenticated users from /{locale}/dashboard to /{locale}/login
}
```

## Navigation

- Use `next/link` for client-side navigation
- Always include the active locale in hrefs
- Use locale-aware helpers for programmatic navigation
- Prefetch likely next pages with TanStack Query

## Related Documents

- [i18n](./i18n.md)
- [App Router](./app-router.md)
- [Layouts](./layouts.md)
- [Authentication](../api/authentication.md)
