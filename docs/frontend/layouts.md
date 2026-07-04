# Layouts

## Purpose

Define layout structure for the Jaryan frontend using Next.js nested layouts.

## Layout Hierarchy

```
app/layout.tsx                         # Root layout (html shell, providers)
  app/[locale]/layout.tsx              # Locale layout (lang, dir, fonts)
    app/[locale]/(public)/layout.tsx   # Public website layout
    app/[locale]/(dashboard)/layout.tsx # Admin dashboard layout
```

## Root Layout

- Provide global providers (TanStack Query, Redux, theme)
- Avoid hardcoding `lang` or `dir` here when locale is available in a child layout
- Apply the active theme class (`light` / `dark`) on `<html>`

## Locale Layout

- Read `locale` from route params
- Set `lang` and `dir` for the active locale
- Use the global Yekan Bakh font from the root layout
- Wrap children with i18n providers when required

| Locale | `lang` | `dir` |
|--------|--------|-------|
| `fa` | `fa` | `rtl` |
| `en` | `en` | `ltr` |
| `ar` | `ar` | `rtl` |

## Public Website Layout

- Header with institute branding and navigation
- Language switcher
- Theme toggle (light / dark)
- Main content area
- Footer with contact and links
- Responsive navigation (desktop menu, mobile hamburger)

## Dashboard Layout

- Sidebar navigation with module links
- Top bar with user menu, notifications, language switcher, and theme toggle
- Breadcrumb navigation
- Main content area with consistent padding

## Rules

- Use nested layouts — do not duplicate layout code in pages
- Layouts are Server Components by default
- Interactive layout elements (sidebar toggle, user menu, language switcher, theme toggle) are Client Components within the layout
- Keep visual hierarchy clear with consistent spacing
- Support RTL and LTR without separate layout trees when possible

## Responsive

Support all breakpoints:

- Desktop (1280px+)
- Laptop (1024px)
- Tablet (768px)
- Mobile (320px+)

Use Flex and Grid. Avoid fixed widths.

## Theme

Layouts must support light and dark mode using theme variables.

- Theme modes: `light`, `dark`
- Default theme: `light`
- Persist theme preference in `localStorage`
- Manage theme UI state with Redux Toolkit
- Apply theme via a class on `<html>` (e.g. `class="dark"`)
- Never hardcode colors in layout components

## Related Documents

- [i18n](./i18n.md)
- [App Router](./app-router.md)
- [Routing](./routing.md)
- [UI](./ui.md)
