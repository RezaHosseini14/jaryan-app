# Sorting

## Purpose

Define how list endpoints support sorting so clients can order results predictably.

## Goals

Allow clients to control the order of collection results.

## Query Parameters

```
GET /api/v1/events?sortBy=startDate&order=desc
```

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `sortBy` | string | varies per endpoint | Field to sort by |
| `order` | `asc` \| `desc` | `desc` | Sort direction |

## Rules

- Validate `sortBy` against an allowlist of sortable fields per endpoint
- Reject invalid `sortBy` or `order` values
- Default sort should be documented per endpoint (e.g. `createdAt desc`)
- Combine sorting with [pagination](./pagination.md) and [filtering](./filtering.md)

## Allowed Fields

Each endpoint must document its sortable fields. Example for events:

| Field | Description |
|-------|-------------|
| `createdAt` | Creation date |
| `startDate` | Event start date |
| `title` | Event title |
| `status` | Publication status |

## Performance

- Create indexes on frequently sorted columns
- Avoid sorting on unindexed computed fields

## Related Documents

- [Pagination](./pagination.md)
- [Filtering](./filtering.md)
- [API Design](./api-design.md)
