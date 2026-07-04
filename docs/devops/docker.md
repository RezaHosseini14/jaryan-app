# Docker

## Purpose

Define Docker and containerization standards for the Jaryan platform.

## Principle

All services should be containerized for reproducible development and deployment.

## Services

| Container | Image Base | Purpose |
|-----------|-----------|---------|
| Frontend | Node.js (multi-stage) | Next.js application |
| Backend | Node.js (multi-stage) | NestJS API |
| PostgreSQL | Official PostgreSQL | Primary database |
| Redis | Official Redis | Cache and job queues |
| MinIO | Official MinIO | Object storage |
| Nginx | Official Nginx | Reverse proxy |

## Image Guidelines

- Use official base images when possible
- Prefer lightweight images (Alpine where compatible)
- Use multi-stage builds for production images
- Each service has its own container

## Iranian Registry (ArvanCloud)

All public images are pulled from the ArvanCloud Docker Hub mirror:

```
docker.arvancloud.ir
```

| Original Image | ArvanCloud Image |
|----------------|------------------|
| `postgres:16-alpine` | `docker.arvancloud.ir/library/postgres:16-alpine` |
| `redis:7-alpine` | `docker.arvancloud.ir/library/redis:7-alpine` |
| `minio/minio:latest` | `docker.arvancloud.ir/minio/minio:latest` |
| `nginx:alpine` | `docker.arvancloud.ir/library/nginx:alpine` |
| `node:20-alpine` | `docker.arvancloud.ir/library/node:20-alpine` |

Official Docker Hub images use the `library/` prefix. Third-party images keep their organization path.

Optional: configure Docker daemon on the server as a global mirror:

```json
{
  "registry-mirrors": ["https://docker.arvancloud.ir"]
}
```

Save as `/etc/docker/daemon.json`, then run `systemctl restart docker`.

## Docker Compose

Development environment must be reproducible:

```yaml
services:
  frontend:
  backend:
  postgres:
  redis:
  minio:
  nginx:
```

Services should start in the correct order with health check dependencies.

## Environment

- Never hardcode secrets in Dockerfiles or compose files
- Use environment variables and `.env` files
- Provide sensible defaults for development

## Networking

- Use Docker networks for inter-service communication
- Avoid exposing unnecessary ports to the host
- Nginx is the only service exposed externally in production

## Volumes

- Persist PostgreSQL data in named volumes
- Persist MinIO data in named volumes
- Never store persistent data inside containers

## Health Checks

Add health checks to all services:

```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
  interval: 30s
  timeout: 10s
  retries: 3
```

## Related Documents

- [Deployment](../architecture/deployment.md)
- [Environments](./environments.md)
- [CI/CD](./ci-cd.md)
