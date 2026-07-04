# Database

## Purpose

Define database standards for the Jaryan platform using PostgreSQL and Prisma ORM.

## Technology

- **PostgreSQL** — primary relational database
- **Prisma ORM** — schema definition, migrations, and query builder

## Design Principles

- Normalize tables — avoid duplicated data
- Always define explicit relations with foreign keys
- Never duplicate queries — reuse repositories
- Store files outside the database (MinIO for media)
- Design schemas for long-term maintainability

## Schema Location

```
apps/backend/prisma/
  schema.prisma       # Database schema
  migrations/         # Migration history
```

## Rules

- Never modify production schema manually
- Always create migrations for schema changes
- Use UUID for primary keys unless business requirements specify otherwise
- Prefer soft delete for important business entities
- Use transactions when multiple operations must succeed or fail together

## Performance

- Create indexes only when justified by query patterns
- Select only required fields — avoid over-fetching
- Avoid unnecessary joins
- Use pagination for large collections

## Search

Prefer PostgreSQL Full Text Search before introducing Elasticsearch.

## JSON

Use JSONB only when structure is flexible. Do not replace relational modeling with JSON.

## Audit

Critical entities should support auditing. See [Audit Log](../security/audit-log.md).

## Related Documents

- [Entities](./entities.md)
- [Relations](./relations.md)
- [Migrations](./migrations.md)
- [Indexes](./indexes.md)
- [Seed](./seed.md)
