# Migrations

## Purpose

Define database migration standards for safe, reproducible schema changes.

## Technology

Prisma Migrate for generating and applying migrations.

## Rules

- **Never modify production schema manually**
- Always create migrations for schema changes
- Review generated SQL before applying
- Test migrations on staging before production
- Migrations must be reversible when possible

## Workflow

### Development

```bash
# After changing schema.prisma
npx prisma migrate dev --name describe_the_change
```

### Staging / Production

```bash
npx prisma migrate deploy
```

## Naming

Use descriptive migration names:

```
add_event_gallery_table
add_asset_transfer_history
add_financial_approval_workflow
```

## Best Practices

- One logical change per migration
- Do not mix unrelated schema changes
- Add indexes in separate migrations when adding large tables
- Use `@default` for new non-nullable columns on existing tables
- Document breaking changes in migration commit messages

## Rollback

- Prisma does not support automatic rollback
- Create a new migration to revert changes
- Keep backup before applying migrations in production

## Related Documents

- [Database](./database.md)
- [Entities](./entities.md)
- [Seed](./seed.md)
