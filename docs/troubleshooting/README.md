# Troubleshooting

## Purpose

Common issues and solutions for Jaryan development and deployment.

## Docker Issues

### Services won't start

```bash
# Check service status
docker compose ps

# View logs for a specific service
docker compose logs backend

# Restart all services
docker compose down && docker compose up -d
```

### Port conflicts

Ensure ports 3000 (frontend), 3001 (backend), 5432 (PostgreSQL), 6379 (Redis), and 9000 (MinIO) are not in use.

## Database Issues

### Migration fails

```bash
# Reset development database (destructive)
npx prisma migrate reset

# Check migration status
npx prisma migrate status
```

### Connection refused

Verify `DATABASE_URL` in `.env` matches Docker Compose PostgreSQL configuration.

## Authentication Issues

### 401 on protected endpoints

- Verify access token is sent in `Authorization: Bearer <token>` header
- Check token expiration — refresh if needed
- Ensure the user account is active

### Refresh token fails

- Clear cookies and log in again
- Verify `JWT_REFRESH_SECRET` is set in environment

## Frontend Issues

### Hydration mismatch

- Ensure Server and Client Components render the same initial content
- Check for browser-only APIs used in Server Components

### API calls fail

- Verify `API_URL` environment variable
- Check CORS configuration on backend
- Ensure backend is running and healthy

## Media Upload Issues

### Upload fails

- Check MinIO is running: `docker compose ps minio`
- Verify `MINIO_*` environment variables
- Check file size and type against allowed limits

## Build Issues

### TypeScript errors

```bash
# Check types across the monorepo
npm run typecheck
```

Never ignore TypeScript errors or use `any`.

## Getting More Help

- Check service logs: `docker compose logs <service>`
- Review [Environments](../devops/environments.md) for configuration
- Review [Docker](../devops/docker.md) for container setup
