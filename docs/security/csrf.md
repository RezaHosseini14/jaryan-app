# CSRF Protection

## Purpose

Define Cross-Site Request Forgery (CSRF) protection standards.

## Context

Jaryan uses JWT-based authentication (not session cookies), which reduces CSRF risk for API requests authenticated via `Authorization` header.

## API Requests

- API requests use `Authorization: Bearer <token>` header
- Browsers do not automatically attach Bearer tokens to cross-origin requests
- This provides inherent CSRF protection for API endpoints

## Cookie-Based Tokens

If refresh tokens are stored in HTTP-only cookies:

- Set `SameSite=Strict` or `SameSite=Lax`
- Set `Secure` flag in production
- Use CSRF tokens for state-changing cookie-authenticated requests

## Same-Origin Policy

- Configure CORS to allow only trusted origins
- Never use `Access-Control-Allow-Origin: *` with credentials

## Forms

- Use CSRF tokens for server-rendered forms if applicable
- Validate origin headers on sensitive endpoints

## Related Documents

- [Security](./security.md)
- [Authentication](../api/authentication.md)
- [JWT](./jwt.md)
