# Articles

## Purpose

Document the Articles module for publishing cultural articles on the public website.

## Responsibilities

Articles are cultural content published alongside events, videos, and podcasts.

### Article Fields

| Field | Description |
|-------|-------------|
| Title | Article title |
| Slug | URL-friendly identifier |
| Summary | Short description for listings |
| Content | Full article body (rich text) |
| Cover Image | Primary visual (Media reference) |
| Categories | Article categorization |
| Tags | Searchable tags |
| Author | Content author (User reference) |
| Status | Publication status |
| Published At | Publication date |

## Status

| Status | Description |
|--------|-------------|
| `draft` | Not visible on public website |
| `published` | Visible on public website |
| `archived` | No longer active |

## Relations

- Cover image and inline media (Media references)
- Categories and tags
- Author (User reference)

## API Features

Support search, filtering, sorting, and pagination on list endpoints.

## Permissions

Only authorized users may create, update, delete, and publish articles.

## Module Boundaries

Keep the Articles module independent. Use the Media module for file uploads and the Notification Service for publish notifications.

## Related Documents

- [Events](./events.md)
- [Media](./media.md)
