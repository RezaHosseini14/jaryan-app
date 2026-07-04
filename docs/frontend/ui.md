# UI Design System

## Purpose

Define UI and design system standards for the Jaryan frontend.

## Principle

Use the project's design system. Never create random UI styles.

## Design Tokens

Always use design tokens. Never hardcode:

- Colors
- Font sizes
- Border radius
- Shadows
- Spacing
- Z-index

## Brand Colors

Jaryan brand palette is fixed. Never invent alternate primary colors.

| Token | Light | Dark | Usage |
|-------|-------|------|--------|
| `primary` | `#006b3f` | `#1f9a5c` | Buttons, links, active states, avatars |
| `primary-hover` | `#005533` | `#27b06b` | Hover / pressed primary |
| `primary-soft` | `#e6f4ee` | `#123528` | Soft backgrounds, chips |
| `primary-foreground` | `#ffffff` | `#ffffff` | Text on primary |
| `accent` | `#e8a317` | `#f0b429` | Logo gold, highlights, badges |
| `accent-hover` | `#d4920f` | `#f5c14d` | Hover accent |
| `accent-foreground` | `#111111` | `#111111` | Text on accent |
| `brand-ink` | `#000000` | `#000000` | Logo plate / brand black |
| `brand-paper` | `#ffffff` | `#ffffff` | Brand white |

Rules:

- Primary brand green is always `#006b3f` in light mode
- Accent gold comes from the official logo mark and **must be visible in the UI**
- Use CSS variables (`--color-primary`, `--color-accent`, ...) — never hardcode hex in components
- Tailwind tokens: `bg-primary`, `text-primary`, `bg-accent`, `text-accent`, `bg-brand-ink`
- Source of truth in code: `app/globals.css` and `lib/brand.ts`
- Logo asset: `public/images/jaryan-logo.png`
- Logo component: `components/layout/brand-logo.tsx`

### Where to use each color

| Color | Use for |
|-------|---------|
| Primary green | Main actions, active nav background, avatar fill |
| Accent gold | Active indicators, role labels, secondary CTAs, focus rings, avatar ring |
| Brand ink | Logo plate background |

```css
:root {
  --color-primary: #006b3f;
  --color-accent: #e8a317;
  --color-brand-ink: #000000;
}
```

## Components

- Create reusable components in `components/ui/`
- Prefer composition over duplication
- Keep components focused
- Split large components

## Responsive Design

Desktop-first approach. Support:

- Desktop (1280px+)
- Laptop (1024px)
- Tablet (768px)
- Mobile (320px+)

Use Flex and Grid. Avoid fixed widths.

## Theme (Light / Dark)

The platform supports light and dark mode.

| Mode | Description |
|------|-------------|
| `light` | Default theme |
| `dark` | Dark theme |

Rules:

- Default theme is `light`
- Persist user preference in `localStorage`
- Store theme UI state in Redux Toolkit
- Apply theme with a class strategy on `<html>` (e.g. `class="dark"`)
- Never hardcode colors — use CSS variables / design tokens
- Every component must look correct in both themes
- Provide a theme toggle in public header and dashboard top bar

Example token usage:

```css
:root {
  --color-background: ...;
  --color-foreground: ...;
}

.dark {
  --color-background: ...;
  --color-foreground: ...;
}
```

## Typography

The primary project font is **Yekan Bakh**.

| Weight | File | CSS weight |
|--------|------|------------|
| Regular | `yekan-bakh-regular.woff` | `400` |
| Medium | `yekan-bakh-medium.woff` | `500` |
| SemiBold | `yekan-bakh-semibold.woff` | `600` |
| Bold | `yekan-bakh-bold.woff` | `700` |
| ExtraBold | `yekan-bakh-extrabold.woff` | `800` |

Rules:

- Load Yekan Bakh with `next/font/local` from `apps/frontend/fonts/yekan-bakh/`
- Expose it as CSS variable `--font-yekan-bakh`
- Use it as the default `font-sans` family in Tailwind
- Apply it globally on `body`
- Fallback fonts: `Tahoma`, `Arial`, `sans-serif`
- Never load Yekan Bakh from a CDN
- Never use another primary UI font unless explicitly approved
- Use `font-display: swap` (handled by `next/font`)

Implementation entry point:

```
apps/frontend/lib/fonts.ts
```

## Internationalization and Direction

UI must support:

- Persian (`fa`, RTL, default)
- English (`en`, LTR)
- Arabic (`ar`, RTL)

Rules:

- Never hardcode user-facing text
- Use translation message files
- Use logical spacing utilities for RTL/LTR
- Use Yekan Bakh for all locales (supports Persian, Arabic, and Latin)

See [i18n](./i18n.md).

## Icons

- Use one icon library across the project
- Icons should have consistent size
- Directional icons must flip in RTL when appropriate

## Page States

Every page must support:

| State | Implementation |
|-------|---------------|
| Empty | Illustration + message + action |
| Loading | Skeleton components |
| Error | Error message + retry button |

Empty, loading, and error messages must be translated.

## Layout

- Use consistent spacing from the design token scale
- Keep visual hierarchy clear
- Never nest containers unnecessarily

## Related Documents

- [i18n](./i18n.md)
- [Components](./components.md)
- [Accessibility](./accessibility.md)
- [Animations](./animations.md)
- [Layouts](./layouts.md)
