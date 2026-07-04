# CI/CD

## Purpose

Define continuous integration and deployment pipeline standards.

## Pipeline Stages

| Stage | Actions |
|-------|---------|
| Lint | ESLint, Prettier, TypeScript check |
| Test | Unit tests, integration tests |
| Build | Docker image build (multi-stage) |
| Deploy | Deploy to staging/production |

## Triggers

| Event | Pipeline |
|-------|----------|
| Pull request | Lint + Test + Build |
| Merge to `main` | Lint + Test + Build + Deploy to staging |
| Release tag | Deploy to production |

## Rules

- All PRs must pass CI before merge
- Keep pipeline fast — parallelize independent jobs
- Cache dependencies (node_modules, Docker layers)
- Never deploy failing builds

## Docker Build

- Build images in CI using multi-stage Dockerfiles
- Tag images with commit SHA and environment
- Push images to container registry

## Database Migrations

- Run migrations as part of deployment, before starting new containers
- Never run migrations automatically in production without review

## Deployment

1. Build and push Docker images
2. Run database migrations
3. Deploy new containers with zero-downtime strategy
4. Verify health checks
5. Roll back on failure

## Related Documents

- [Docker](./docker.md)
- [Environments](./environments.md)
- [Deployment](../architecture/deployment.md)
