# Backups

## Purpose

Define backup standards for database and object storage data.

## What to Back Up

| Data | Method | Frequency |
|------|--------|-----------|
| PostgreSQL | `pg_dump` or managed backup | Daily |
| MinIO (media files) | Object storage replication or sync | Daily |
| Redis | RDB snapshots (if persistence needed) | Daily |
| Configuration | Version controlled in Git | On change |

## Database Backups

- Automated daily full backups
- Retain backups for at least 30 days
- Test restore procedure monthly
- Store backups in a separate location from production

```bash
pg_dump -h localhost -U jaryan -d jaryan_db -F c -f backup_$(date +%Y%m%d).dump
```

## Object Storage Backups

- Replicate MinIO buckets to secondary storage
- Include media metadata (stored in PostgreSQL, backed up with database)

## Recovery

Document and test recovery procedures:

1. Restore database from latest backup
2. Restore object storage files
3. Run pending migrations if needed
4. Verify data integrity
5. Restart services

## Rules

- Never store backups inside production containers
- Encrypt backups at rest
- Restrict backup access to authorized personnel
- Log backup and restore operations

## Related Documents

- [Database](../database/database.md)
- [Docker](./docker.md)
- [Deployment](../architecture/deployment.md)
