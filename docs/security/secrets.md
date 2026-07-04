# Secrets Management

## Purpose

Define how secrets are stored, accessed, and rotated in the Jaryan platform.

## Principle

Never hardcode secrets in source code, configuration files committed to Git, or Docker images.

## Secret Types

| Secret | Storage |
|--------|---------|
| Database credentials | Environment variables |
| JWT signing keys | Environment variables / secret manager |
| Redis password | Environment variables |
| MinIO access keys | Environment variables |
| Email/SMS API keys | Environment variables |
| Encryption keys | Environment variables / secret manager |

## Environment Variables

- Use `.env` files for local development only
- Never commit `.env` files to version control
- Provide `.env.example` with placeholder values
- Use different secrets per environment

## Access Rules

- Backend services load secrets via NestJS `ConfigModule`
- Frontend must never have access to server secrets
- Only expose public configuration to the frontend (e.g. API URL)

## Rotation

- Support key rotation without downtime
- Document rotation procedures
- Rotate compromised secrets immediately

## Never Log

- Passwords
- API keys
- Private keys
- Tokens
- Encryption keys

## Related Documents

- [Security](./security.md)
- [Encryption](../api/encryption.md)
- [Environments](../devops/environments.md)
