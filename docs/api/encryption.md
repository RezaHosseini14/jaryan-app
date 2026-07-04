# Encryption

## Purpose

Define encryption standards for protecting sensitive data in transit and at rest.

## Goals

Protect sensitive data in transit and at rest.

## Architecture

Encryption is a cross-cutting concern. Business logic must not implement encryption directly.

```
Request → Decryption → Validation → Business Logic → Response Encryption → Response
```

## Standards

- HTTPS/TLS everywhere (TLS 1.2+)
- JWT signed with strong secret or asymmetric keys
- Passwords hashed with Argon2id (preferred) or bcrypt
- Encrypt sensitive application secrets at rest

## Keys

- Never hardcode keys
- Load keys from configuration (environment variables or secret managers)
- Rotate keys when necessary
- Store encryption keys separately from encrypted data

## Data in Transit

- Use TLS 1.2+ for all connections
- Never send secrets in query strings

## Data at Rest

- Encrypt sensitive fields when required by business rules
- Store keys separately from encrypted data

## Key Rotation

- Support key rotation without downtime
- Version encryption keys for gradual migration

## Secrets — Never Log

- Tokens
- Passwords
- Encryption keys
- Private keys

## Algorithms

Use modern, secure algorithms. Never create custom cryptography.

## Best Practices

- Reuse existing encryption utilities
- Never duplicate encryption code
- Never expose implementation details in error messages
- Log encryption failures without exposing secrets

## Related Documents

- [Authentication](./authentication.md)
- [Secrets](../security/secrets.md)
- [JWT](../security/jwt.md)
