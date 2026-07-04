# JWT

## Purpose

Define JWT token standards for authentication in the Jaryan platform.

## Token Types

### Access Token

- Short-lived (e.g. 15 minutes)
- Sent in `Authorization: Bearer <token>` header
- Contains user ID and role claims
- Used for API request authentication

### Refresh Token

- Longer-lived (e.g. 7 days)
- Stored securely (HTTP-only cookie recommended)
- Used only to obtain new access tokens
- Supports rotation and revocation

## Token Structure

Access token payload should include:

- `sub` — user ID
- `role` — user role
- `iat` — issued at
- `exp` — expiration

Never include sensitive data (passwords, personal details) in token payloads.

## Signing

- Use strong secrets or asymmetric keys (RS256)
- Never hardcode signing keys
- Load keys from environment variables

## Refresh Flow

1. Client sends refresh token to `/api/v1/auth/refresh`
2. Server validates refresh token
3. Server issues new access token
4. Server rotates refresh token (invalidates old one)
5. Client stores new tokens

## Revocation

- Logout invalidates the refresh token
- Compromised tokens must be blacklisted immediately
- Support token revocation via Redis

## Security Rules

- Never log tokens
- Never send tokens in query strings
- Use short expiration for access tokens
- Validate token signature on every request

## Related Documents

- [Authentication](../api/authentication.md)
- [Encryption](../api/encryption.md)
- [Secrets](./secrets.md)
