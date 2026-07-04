# Indexes

## Purpose

Define indexing standards for PostgreSQL query performance.

## Principle

Create indexes only when justified by actual query patterns. Avoid over-indexing.

## When to Index

| Scenario | Example |
|----------|---------|
| Foreign keys | `events.createdById` |
| Frequently filtered columns | `events.status` |
| Frequently sorted columns | `events.startDate` |
| Unique constraints | `users.email`, `assets.code` |
| Full text search | `events.title`, `events.description` |

## When Not to Index

- Small tables with few rows
- Columns rarely used in WHERE or ORDER BY clauses
- Columns with low cardinality (e.g. boolean flags on small datasets)

## Naming Convention

```
idx_{table}_{column(s)}
```

Examples:

- `idx_events_status`
- `idx_events_start_date`
- `idx_assets_warehouse_id`
- `idx_users_email` (unique)

## Composite Indexes

Create composite indexes for common multi-column queries:

```sql
CREATE INDEX idx_events_status_start_date ON events (status, start_date DESC);
```

## Full Text Search

For search features, use PostgreSQL GIN indexes:

```sql
CREATE INDEX idx_events_search ON events USING GIN (to_tsvector('english', title || ' ' || description));
```

## Monitoring

- Measure query performance before adding indexes
- Review unused indexes periodically
- Do not guess bottlenecks — use `EXPLAIN ANALYZE`

## Related Documents

- [Database](./database.md)
- [Filtering](../api/filtering.md)
- [Performance](../frontend/performance.md)
