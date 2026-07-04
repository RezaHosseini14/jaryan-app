# Interceptors

## Purpose

Describe NestJS interceptors used for cross-cutting concerns in the Jaryan backend.

## Use Cases

| Interceptor | Purpose |
|-------------|---------|
| Logging | Log request/response metadata |
| Response mapping | Transform responses to standard format |
| Encryption | Encrypt/decrypt sensitive payloads |
| Timing | Measure request duration |

## Response Mapping

All API responses should follow the standard format:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { },
  "meta": { }
}
```

Use a response mapping interceptor to wrap service results consistently.

## Logging Interceptor

Log request metadata without sensitive data:

- HTTP method and path
- Response status code
- Request duration
- User ID (if authenticated)

Never log:

- Passwords
- Tokens
- Encryption keys
- Sensitive personal information

## Encryption Interceptor

For endpoints requiring payload encryption:

1. Decrypt incoming request before validation
2. Process business logic
3. Encrypt response after business logic

## Rules

- Interceptors handle cross-cutting concerns only
- Business logic belongs in services, not interceptors
- Keep interceptors focused — one responsibility each

## Related Documents

- [Filters](./filters.md)
- [Encryption](../api/encryption.md)
- [Logging](../devops/logging.md)
