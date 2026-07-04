# Exception Filters

## Purpose

Describe how exceptions are caught and transformed into consistent API error responses.

## Responsibilities

Exception filters:

- Catch unhandled exceptions
- Transform errors into the standard API response format
- Prevent internal error details from leaking to clients
- Log errors for debugging

## Standard Error Response

```json
{
  "success": false,
  "message": "Event not found",
  "data": null
}
```

Validation errors include field details:

```json
{
  "success": false,
  "message": "Validation failed",
  "data": {
    "errors": [
      { "field": "title", "message": "Title is required" }
    ]
  }
}
```

## HTTP Status Mapping

| Exception | Status Code |
|-----------|-------------|
| `BadRequestException` | 400 |
| `UnauthorizedException` | 401 |
| `ForbiddenException` | 403 |
| `NotFoundException` | 404 |
| `ConflictException` | 409 |
| `TooManyRequestsException` | 429 |
| Unhandled errors | 500 |

## Rules

- Never expose internal error details, stack traces, or database errors to clients
- Log full error details server-side for debugging
- Use typed exceptions from `@nestjs/common`
- Create custom exceptions for domain-specific errors

## Related Documents

- [API Design](../api/api-design.md)
- [Validation](../api/validation.md)
- [Interceptors](./interceptors.md)
