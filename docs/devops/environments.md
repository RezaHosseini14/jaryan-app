# Environments

## Purpose

Define environment configuration for development, staging, and production.

## Environments

| Environment | Purpose | Data |
|-------------|---------|------|
| Development | Local development | Seed data, fake credentials |
| Staging | QA and pre-release testing | Realistic test data |
| Production | Live platform | Real data |

## Configuration

All configuration via environment variables:

| Variable | Description |
|----------|-------------|
| `NODE_ENV` | `development`, `staging`, `production` |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_SECRET` | JWT signing key |
| `JWT_REFRESH_SECRET` | Refresh token signing key |
| `MINIO_ENDPOINT` | MinIO server URL |
| `MINIO_ACCESS_KEY` | MinIO access key |
| `MINIO_SECRET_KEY` | MinIO secret key |
| `API_URL` | Backend API URL (frontend) |

## Rules

- Never hardcode secrets — use environment variables
- Never commit `.env` files to version control
- Provide `.env.example` with placeholder values
- Use different secrets per environment
- Frontend only receives public configuration (`API_URL`, etc.)

## Local Development

```bash
cp .env.example .env
docker compose up -d
```

## Related Documents

- [Secrets](../security/secrets.md)
- [Docker](./docker.md)
- [Deployment](../architecture/deployment.md)
