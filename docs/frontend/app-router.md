# App Router

## Purpose

Define Next.js App Router conventions for the Jaryan frontend.

## Structure

```
app/
  [locale]/
    layout.tsx            # Locale layout (lang, dir, fonts)
    (public)/             # Public website route group
      layout.tsx
      page.tsx
      events/
      articles/
      about/
      login/
    (dashboard)/          # Admin dashboard route group
      layout.tsx
      dashboard/
        page.tsx
        events/
        inventory/
        accounting/
        settings/
  layout.tsx              # Root layout (providers)
  loading.tsx             # Global loading state
  error.tsx               # Global error boundary
  not-found.tsx           # 404 page
  middleware.ts           # Locale + authentication
```

## Locale Segment

`[locale]` is required for all pages.

Supported values: `fa`, `en`, `ar`.

Default: `fa`.

See [i18n](./i18n.md).

## Server Components

- Use Server Components by default
- Prefer server-side rendering for public pages
- Fetch data in Server Components when possible

## Client Components

Mark with `'use client'` only when required:

- User interaction (forms, modals, dropdowns)
- Browser APIs (`localStorage`, `window`)
- React hooks (`useState`, `useEffect`, event handlers)
- Theme toggle and language switcher controls

## Route Groups

Use route groups `(public)` and `(dashboard)` under `[locale]` to organize routes without affecting URL paths beyond the locale prefix.

## Nested Layouts

Each route group has its own layout:

- Public layout — website header, footer, navigation, language switcher, theme toggle
- Dashboard layout — sidebar, top bar, breadcrumbs, language switcher, theme toggle

Locale layout sets `lang` and `dir` for the active locale.

## Metadata

Every page should define locale-aware metadata:

```typescript
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: '...',
    description: '...',
  };
}
```

## Loading and Error States

- Create `loading.tsx` for heavy routes
- Use `error.tsx` for error boundaries
- Use `not-found.tsx` for 404 pages

## Middleware

Handle authentication, localization, and security in `middleware.ts`.

## Images and Fonts

- Always use `next/image` for images
- Use `next/font/local` for font loading
- Primary font is **Yekan Bakh** (`lib/fonts.ts`)
- Font files live in `fonts/yekan-bakh/`

## Related Documents

- [i18n](./i18n.md)
- [Routing](./routing.md)
- [Layouts](./layouts.md)
- [Features](./features.md)
- [Frontend Architecture](../architecture/frontend.md)
