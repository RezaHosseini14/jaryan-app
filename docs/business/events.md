# Events

## Purpose

Document the Event module — one of the core business entities of the Jaryan platform.

## Responsibilities

An event represents a cultural activity published on the public website and managed in the dashboard.

### Event Fields

| Field | Description |
|-------|-------------|
| Title | Event name |
| Slug | URL-friendly identifier |
| Summary | Short description for listings |
| Description | Full event content |
| Cover Image | Primary visual (Media reference) |
| Gallery | Collection of images (Media references) |
| Videos | Video content (Media references) |
| Audio | Audio content (Media references) |
| Documents | Related documents (Media references) |
| Categories | Event categorization |
| Tags | Searchable tags |
| Organizer | Responsible person or department |
| Location | Physical or virtual location |
| Start Date | Event start |
| End Date | Event end |
| Status | Publication status |

## Status

| Status | Description |
|--------|-------------|
| `draft` | Not visible on public website |
| `published` | Visible on public website |
| `archived` | No longer active, kept for history |

## Relations

- Multiple media files (cover, gallery, videos, audio, documents)
- Categories and tags
- Creator and last editor (User references)

## API Features

Support search, filtering, sorting, and pagination on list endpoints.

### Admin endpoints (`/api/v1/events`)

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| `GET` | `/events` | `events.read` | List events (all statuses) |
| `GET` | `/events/:id` | `events.read` | Event detail (includes media) |
| `POST` | `/events` | `events.create` | Create event (status defaults to `draft`) |
| `PATCH` | `/events/:id` | `events.update` | Update event fields |
| `POST` | `/events/:id/publish` | `events.publish` | Set status to `published` |
| `POST` | `/events/:id/archive` | `events.publish` | Set status to `archived` |
| `DELETE` | `/events/:id` | `events.delete` | Soft-delete event |

### Public endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/events/public` | Public | List published events |
| `GET` | `/events/public/:slug` | Public | Published event detail by slug |

List queries support `page`, `limit`, `search`, `status` (admin only), `from`, `to`, `sortBy`, and `order`.

## Permissions

Only authorized users may create, update, delete, and publish events.

## Performance

Avoid loading all media by default. Load related data only when needed (detail view).

## Module Boundaries

Keep the Event module independent. Do not mix accounting, inventory, or notification logic inside the Event module. Use the Notification Service for event-related notifications.

## Related Documents

- [Media](./media.md)
- [Articles](./articles.md)
- [Permissions](../security/permissions.md)
