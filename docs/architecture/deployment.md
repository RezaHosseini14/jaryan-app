# Deployment

## Purpose

Describe how Jaryan is deployed across environments using containerized infrastructure.

## Infrastructure Components

| Service | Role |
|---------|------|
| Frontend | Next.js application |
| Backend | NestJS API |
| PostgreSQL | Primary database |
| Redis | Caching and job queues |
| MinIO | Object storage for media files |
| Nginx | Reverse proxy and TLS termination |

## Containerization

All services should be containerized using Docker.

- Use official base images when possible
- Prefer lightweight images
- Use multi-stage builds for production images
- Each service runs in its own container

## Environment Configuration

- Never hardcode secrets
- Use environment variables for all configuration
- Provide sensible defaults for local development
- Use separate configuration per environment (development, staging, production)

## Networking

- Use Docker networks for inter-service communication
- Avoid exposing unnecessary ports
- Nginx handles external traffic and routes to internal services

## Data Persistence

- Use Docker volumes for PostgreSQL data
- Use Docker volumes for MinIO object storage
- Never store persistent data inside containers

## Production Requirements

- HTTPS/TLS everywhere (TLS 1.2+)
- Enable appropriate HTTP security headers
- Health checks on all services
- Automated backups for database and object storage
- Monitoring and centralized logging

## Deployment Flow

1. Build Docker images (multi-stage)
2. Run database migrations
3. Deploy backend and frontend containers
4. Verify health checks
5. Monitor logs and metrics

## Related Documents

- [Docker](../devops/docker.md)
- [Environments](../devops/environments.md)
- [CI/CD](../devops/ci-cd.md)
- [Backups](../devops/backups.md)
- [Monitoring](../devops/monitoring.md)
