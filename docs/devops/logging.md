# Logging

## Purpose

Define logging standards for observability and debugging.

## Log Levels

| Level | Usage |
|-------|-------|
| `error` | Unhandled exceptions, failed operations |
| `warn` | Recoverable issues, deprecation warnings |
| `info` | Request handling, business events |
| `debug` | Detailed debugging (development only) |

## What to Log

- HTTP method, path, status code, duration
- Authentication events (login success/failure)
- Business events (event published, expense approved)
- Job queue events (started, completed, failed)
- Scheduler task execution

## Never Log

- Passwords
- Tokens (access, refresh)
- Encryption keys
- API keys
- Sensitive personal information (full national ID, etc.)

## Structure

Use structured JSON logging in production:

```json
{
  "level": "info",
  "timestamp": "2026-07-03T12:00:00Z",
  "message": "Event created",
  "userId": "uuid",
  "eventId": "uuid",
  "duration": 45
}
```

## Request Logging

Use NestJS logging interceptor for request/response metadata. Log duration for performance monitoring.

## Error Logging

Log full error details server-side (stack trace, context). Never expose these to API clients.

## Related Documents

- [Monitoring](./monitoring.md)
- [Audit Log](../security/audit-log.md)
- [Interceptors](../backend/interceptors.md)
