# Frontend Architecture

## Purpose

Describe the Next.js frontend architecture, component strategy, and data flow patterns.

## Framework

- **Next.js App Router** — server-first rendering
- **TypeScript** — strict typing throughout
- **Tailwind CSS** — utility-first styling

## Architecture Style

- Feature-first organization
- Server Components by default
- Client Components only when interaction is required

## Feature Structure

Organize code by business domain:

```
features/
  auth/
  events/
  inventory/
  media/
```

Never organize unrelated business domains under generic folders like `components/`, `services/`, or `hooks/`.

## Data Flow

```
Components
  ↓
Hooks
  ↓
Services
  ↓
API
```

Never call Axios directly inside UI components. Always use the service layer.

## Server Components

- Use Server Components by default
- Prefer server-side rendering for public pages
- Use `generateMetadata` for dynamic metadata
- Create `loading.tsx` for heavy routes
- Use `error.tsx` and `not-found.tsx` for error handling

## Client Components

Use Client Components only when required:

- User interaction (forms, modals, drag-and-drop)
- Browser APIs
- React hooks that require client context

## State Management

| Concern | Tool |
|---------|------|
| Server state | TanStack Query |
| Client state | Redux Toolkit (only when necessary) |
| Local UI state | React `useState` |

Never store API data in Redux.

## Forms

- React Hook Form for form state
- Zod for validation schemas
- Validation schemas belong outside UI components

## Performance

- Lazy load heavy components
- Use `next/image` for images
- Use `next/font` for fonts
- Memoize only when needed
- Avoid unnecessary re-renders

## Internationalization

- Locales: `fa` (default, RTL), `en` (LTR), `ar` (RTL)
- All routes are locale-prefixed: `/{locale}/...`
- UI strings come from message files, never hardcoded
- Theme supports `light` (default) and `dark`
- Primary font is **Yekan Bakh** via `next/font/local`
- Brand colors: primary `#006b3f`, accent gold `#e8a317` (logo)

See [i18n](../frontend/i18n.md) and [UI](../frontend/ui.md).

## Middleware

Handle authentication, localization, and security in middleware.

Middleware must:

- Redirect `/` to `/fa`
- Validate locale segments
- Protect `/{locale}/dashboard/*`

## Related Documents

- [App Router](../frontend/app-router.md)
- [i18n](../frontend/i18n.md)
- [Features](../frontend/features.md)
- [Components](../frontend/components.md)
- [React Query](../frontend/react-query.md)
- [State Management](../frontend/state-management.md)
- [UI](../frontend/ui.md)
