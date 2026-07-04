# Test Data

## Purpose

Define standards for test data creation and management.

## Principles

- Test data must be predictable and reproducible
- Never use production data in tests
- Clean up test data after test runs

## Test Database

- Dedicated test database separate from development and production
- Reset schema and seed data before test suites
- Use transactions with rollback where possible for faster cleanup

## Seed Data for Tests

### Required Base Data

| Entity | Purpose |
|--------|---------|
| Roles | All system roles with permissions |
| Test users | One user per role |
| Categories | Default event and financial categories |

### Test Users

| Role | Email | Purpose |
|------|-------|---------|
| Super Admin | `superadmin@test.com` | Full access tests |
| Admin | `admin@test.com` | Admin workflow tests |
| Event Manager | `events@test.com` | Event CRUD tests |
| Accountant | `accountant@test.com` | Financial workflow tests |
| Inventory Manager | `inventory@test.com` | Inventory tests |
| User | `user@test.com` | Limited access tests |

Passwords are hashed in seed data. Use a known test password documented in test setup.

## Factories

Use factory functions to create test entities:

```typescript
function createTestEvent(overrides?: Partial<IEvent>): IEvent {
  return {
    id: randomUUID(),
    title: 'Test Event',
    status: 'draft',
    startDate: new Date().toISOString(),
    ...overrides,
  };
}
```

## Rules

- Factories produce valid default data with optional overrides
- Never depend on specific IDs — generate UUIDs in tests
- Isolate test data — tests must not share mutable state

## Related Documents

- [Testing Strategy](./testing-strategy.md)
- [Database Seed](../database/seed.md)
- [Integration Tests](./integration-tests.md)
