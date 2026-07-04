# Security

## Purpose

Define security standards for the entire Jaryan platform.

## Principle

Security is mandatory. Never sacrifice security for convenience.

## Input Validation

- Validate every request
- Never trust client input
- Sanitize user-provided data where appropriate

## Authentication

- Protect all private endpoints
- Never bypass authentication
- Use JWT access and refresh tokens

## Authorization

- Verify permissions for every protected action
- Never rely on client-side authorization
- Use RBAC with granular permissions

## Secrets

Never hardcode:

- Passwords
- API keys
- Private keys
- Tokens

Load all secrets from environment variables or secret managers.

## Passwords

- Always hash passwords (Argon2id preferred)
- Never log or expose passwords

## Tokens

- Use short-lived access tokens
- Support refresh token rotation
- Invalidate compromised tokens immediately

## Rate Limiting

Protect sensitive endpoints:

- Login
- Password reset
- OTP verification

## Security Headers

- Enable appropriate HTTP security headers
- Use HTTPS in production (TLS 1.2+)

## Logging

Never log:

- Passwords
- Tokens
- Sensitive personal information

## File Uploads

- Validate file type and size
- Reject dangerous file formats
- Never execute uploaded files

## Dependencies

- Keep dependencies updated
- Remove unused packages
- Audit for known vulnerabilities

## Default Behavior

Default to the safest implementation. Do not weaken existing security measures without explicit approval.

## Related Documents

- [JWT](./jwt.md)
- [Secrets](./secrets.md)
- [CSRF](./csrf.md)
- [Rate Limiting](./rate-limit.md)
- [Audit Log](./audit-log.md)
- [Roles](./roles.md)
- [Permissions](./permissions.md)
