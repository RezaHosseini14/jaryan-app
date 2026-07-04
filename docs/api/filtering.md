# Filtering

## Purpose

Define how list endpoints support filtering to help clients retrieve specific subsets of data.

## Goals

Allow clients to narrow collection results without loading unnecessary data.

## Query Parameters

Use query parameters for filters:

```
GET /api/v1/events?status=published&category=music&search=concert
```

## Common Filter Types

| Type | Example |
|------|---------|
| Exact match | `?status=published` |
| Multiple values | `?status=published,draft` |
| Date range | `?startDateFrom=2026-01-01&startDateTo=2026-12-31` |
| Search | `?search=keyword` |
| Relation | `?categoryId=uuid` |

## Rules

- Validate all filter parameters in the DTO
- Reject unknown or invalid filter values
- Combine filters with AND logic by default
- Document available filters per endpoint

## Search

- Prefer PostgreSQL Full Text Search before introducing Elasticsearch
- Search should work alongside other filters

## Performance

- Create database indexes for frequently filtered columns
- Avoid full table scans on large collections
- Always combine filtering with [pagination](./pagination.md)

## Response

Filtering does not change the response structure. Paginated responses still include `items`, `page`, `limit`, `totalItems`, and `totalPages`.

## Related Documents

- [Pagination](./pagination.md)
- [Sorting](./sorting.md)
- [API Design](./api-design.md)
