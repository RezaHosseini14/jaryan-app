# Pagination

## Purpose

Define pagination standards for list endpoints to prevent loading large datasets.

## Goals

Prevent loading large datasets. Always paginate list endpoints.

## Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | number | `1` | Page number (1-based) |
| `limit` | number | `20` | Items per page |

Optional:

| Parameter | Type | Description |
|-----------|------|-------------|
| `sortBy` | string | Field to sort by |
| `order` | `asc` \| `desc` | Sort direction |

## Response

Paginated responses must include:

```json
{
  "success": true,
  "data": {
    "items": [],
    "page": 1,
    "limit": 20,
    "totalItems": 150,
    "totalPages": 8
  }
}
```

## Limits

- Default limit: `20`
- Maximum limit: `100`
- Reject requests with `limit` exceeding the maximum

## Best Practices

- Always paginate list endpoints
- Support [filtering](./filtering.md) and [sorting](./sorting.md) with pagination
- Select only required fields in paginated queries
- Create indexes on frequently paginated and sorted columns

## Related Documents

- [Filtering](./filtering.md)
- [Sorting](./sorting.md)
- [API Design](./api-design.md)
