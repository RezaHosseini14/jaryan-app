# Monitoring

## Purpose

Define monitoring and observability standards for the Jaryan platform.

## Principle

Measure performance before optimizing. Do not guess bottlenecks.

## What to Monitor

| Category | Metrics |
|----------|---------|
| Application | Request rate, error rate, response time (p50, p95, p99) |
| Database | Query duration, connection pool usage, slow queries |
| Redis | Memory usage, hit rate, queue depth |
| Infrastructure | CPU, memory, disk, network per container |
| Business | Active users, events published, failed uploads |

## Health Checks

All services expose health endpoints:

| Service | Endpoint |
|---------|----------|
| Backend | `GET /health` |
| Frontend | `GET /api/health` |
| PostgreSQL | Connection check |
| Redis | PING |
| MinIO | Health endpoint |

## Alerting

Set alerts for:

- Error rate above threshold
- Response time degradation
- Service health check failures
- Disk space running low
- Failed job queue items exceeding threshold

## Performance Baselines

Establish baselines for:

- API response times per endpoint
- Database query times
- Page load times (frontend)

Review and update baselines as the platform grows.

## Related Documents

- [Logging](./logging.md)
- [Performance](../frontend/performance.md)
- [Deployment](../architecture/deployment.md)
