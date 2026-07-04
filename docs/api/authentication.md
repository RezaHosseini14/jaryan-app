# Authentication

## Purpose

Define authentication standards for the Jaryan API using JWT tokens.

## Method

- **JWT Access Token** — short-lived, used for API requests
- **JWT Refresh Token** — long-lived, used to obtain new access tokens

Never use session-based authentication.

## Login Flow

1. Validate credentials (email/username and password)
2. Authenticate the user
3. Generate Access Token
4. Generate Refresh Token
5. Return only required user information

Never expose sensitive user data in the response.

## Refresh Tokens

Refresh tokens must:

- Be stored securely (HTTP-only cookie or secure storage)
- Support rotation on each refresh
- Be revocable

Never issue unlimited refresh tokens.

## Logout

Logout must invalidate the refresh token on the server.

## Passwords

- Always hash passwords (Argon2id preferred, bcrypt acceptable)
- Never store plain text passwords
- Never log passwords

## Guards

Every protected route must use an authentication guard.

Never trust client-side authentication state.

## Token Security

- Use short-lived access tokens
- Support refresh token rotation
- Invalidate compromised tokens immediately
- Never log tokens

## Related Documents

- [JWT](../security/jwt.md)
- [Authorization](./authorization.md)
- [Encryption](./encryption.md)
- [Guards](../backend/guards.md)
