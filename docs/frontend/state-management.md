# State Management

## Purpose

Define when and how to use different state management tools in the Jaryan frontend.

## Decision Matrix

| State Type | Tool | Examples |
|------------|------|----------|
| Server data | TanStack Query | Events list, user profile, notifications |
| Global client state | Redux Toolkit | Auth UI state, theme, sidebar |
| Local UI state | React `useState` | Modal open, form step, toggle |
| Active locale | URL (`/[locale]`) + i18n library | `fa`, `en`, `ar` |

## TanStack Query (Server State)

Use for all data fetched from the API:

- User lists, event lists, articles
- Notifications from API
- Any data that can be refetched

Never store API data in Redux.

## Redux Toolkit (Client State)

Use only when truly necessary:

| Good Use Cases | Bad Use Cases |
|---------------|---------------|
| Authentication UI state | Users list |
| Theme (light/dark) | Events list |
| Sidebar open/closed | Notifications from API |
| Dialog/modal state | Articles |
| Wizard multi-step state | Any API-fetched data |
| Temporary filters | Active locale (belongs in the URL) |

## Before Creating a Redux Slice

Ask:

1. Can this be local `useState`?
2. Can React Query handle it?

If yes to either, do not use Redux.

## Theme State

Theme is client state:

| Field | Values | Default |
|-------|--------|---------|
| `mode` | `light`, `dark` | `light` |

Rules:

- Persist theme in `localStorage`
- Apply theme class on `<html>`
- Never store theme in TanStack Query
- Provide selectors for the active theme mode

## Locale State

Active locale comes from the URL segment (`/[locale]`), not Redux.

Language preference may be remembered for redirects, but the source of truth for the current page language is the route.

## Slice Structure

- One slice per feature
- Keep slices small
- Keep reducers pure — no business logic in reducers
- Always create selectors
- Memoize expensive selectors

## Related Documents

- [React Query](./react-query.md)
- [Features](./features.md)
- [i18n](./i18n.md)
- [UI](./ui.md)
- [Frontend Architecture](../architecture/frontend.md)
