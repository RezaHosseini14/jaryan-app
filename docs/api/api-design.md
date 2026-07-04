# API Design

## Purpose

Define REST API design standards for consistent, predictable, and maintainable endpoints.

## Goals

- Consistent REST APIs
- Versioned endpoints
- Standard response format

## Endpoint Naming

Use nouns, not verbs.

| Good | Bad |
|------|-----|
| `GET /events` | `GET /getEvents` |
| `POST /users` | `POST /createUser` |
| `POST /auth/login` | `POST /doLogin` |

## Base Path

All endpoints use versioned paths:

```
/api/v1/{resource}
```

## HTTP Methods

| Method | Action |
|--------|--------|
| `GET` | Read |
| `POST` | Create |
| `PUT` | Full replace |
| `PATCH` | Partial update |
| `DELETE` | Delete |

## Response Format

All responses must be consistent:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": { },
  "meta": { }
}
```

Error responses follow the same structure with `success: false`.

## Status Codes

Use proper HTTP status codes. Never return `200` for failures.

| Code | Usage |
|------|-------|
| `200` | Successful read or update |
| `201` | Resource created |
| `204` | Successful delete (no body) |
| `400` | Validation error |
| `401` | Unauthenticated |
| `403` | Unauthorized |
| `404` | Resource not found |
| `409` | Conflict |
| `429` | Rate limited |
| `500` | Internal server error |

## Collection Endpoints

All list endpoints must support:

- [Pagination](./pagination.md)
- [Filtering](./filtering.md)
- [Sorting](./sorting.md)
- [Validation](./validation.md)

## Versioning

Support API versioning via URL path: `/api/v1/`.

See [Versioning](./versioning.md) for details.

## Related Documents

- [Authentication](./authentication.md)
- [Authorization](./authorization.md)
- [Pagination](./pagination.md)
- [Filtering](./filtering.md)
- [Sorting](./sorting.md)
