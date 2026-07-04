# Database Seed

## Purpose

Define standards for seeding the database with initial and development data.

## Use Cases

| Environment | Seed Data |
|-------------|-----------|
| Development | Sample users, events, inventory items |
| Staging | Realistic test data for QA |
| Production | Roles, permissions, default settings only |

## Rules

- Seed scripts must be idempotent (safe to run multiple times)
- Never seed production with fake user credentials
- Use environment checks to prevent accidental production seeding
- Hash passwords in seed data — never store plain text

## Structure

```
apps/backend/prisma/
  seed.ts              # Main seed script
  seeds/
    roles.seed.ts      # Default roles and permissions
    settings.seed.ts   # Institute default settings
    dev/
      users.seed.ts    # Development users only
      events.seed.ts   # Sample events for development
```

## Default Seed Data

### Roles and Permissions

Seed all system roles and permissions on first run:

- `SUPER_ADMIN`, `ADMIN`, `ACCOUNTANT`, `EVENT_MANAGER`, `INVENTORY_MANAGER`, `USER`
- All granular permissions

### Settings

Seed institute default settings (name, contact info, configuration).

### Development Only

- Sample admin user
- Sample events with media
- Sample inventory items

## Running Seeds

```bash
# Development
npx prisma db seed

# Production (roles and settings only)
NODE_ENV=production npx prisma db seed
```

## Related Documents

- [Database](./database.md)
- [Migrations](./migrations.md)
- [Entities](./entities.md)
