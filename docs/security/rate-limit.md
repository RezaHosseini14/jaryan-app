# Rate Limiting

## Purpose

Define rate limiting standards to protect sensitive endpoints from abuse.

## Principle

Protect sensitive endpoints from brute-force attacks, credential stuffing, and denial of service.

## Protected Endpoints

| Endpoint | Limit | Window |
|----------|-------|--------|
| Login | 5 attempts | 15 minutes |
| Password reset | 3 attempts | 1 hour |
| OTP verification | 5 attempts | 15 minutes |
| Registration | 3 attempts | 1 hour |
| File upload | 20 uploads | 1 hour |

Adjust limits based on production traffic analysis.

## Implementation

- Use Redis-backed rate limiting for distributed deployments
- Return `429 Too Many Requests` when limit is exceeded
- Include `Retry-After` header in rate limit responses

## Response

```json
{
  "success": false,
  "message": "Too many requests. Please try again later.",
  "data": {
    "retryAfter": 900
  }
}
```

## Rules

- Rate limit by IP address and/or user ID
- Do not reveal whether an account exists (login endpoints)
- Log rate limit violations for security monitoring
- Whitelist internal services if needed

## Related Documents

- [Security](./security.md)
- [Authentication](../api/authentication.md)
