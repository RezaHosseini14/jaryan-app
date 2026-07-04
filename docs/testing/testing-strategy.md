# Testing Strategy

## Purpose

Define the overall testing approach for the Jaryan platform.

## Principle

Testing is part of development. Critical business logic must be tested.

## Test Pyramid

```
        E2E Tests
       (few, critical flows)
      Integration Tests
     (API endpoints, DB)
    Unit Tests
   (services, utilities)
```

## Test Types

| Type | Scope | Target |
|------|-------|--------|
| Unit | Isolated functions/classes | Services, utilities, business logic |
| Integration | Module interactions | API endpoints, database, module integration |
| End-to-End | Full user flows | Login, create event, upload media, approve expense |

## Priorities

Focus testing on:

1. Authentication and authorization
2. Financial approval workflows
3. Inventory transfer logic
4. Media upload and deletion
5. Event publish workflow

## Test Structure

Use the AAA pattern:

1. **Arrange** — set up test data and dependencies
2. **Act** — execute the code under test
3. **Assert** — verify the outcome

## Mocking

- Mock external dependencies (email, SMS, MinIO)
- Avoid mocking business logic under test
- Use test database for integration tests

## Coverage

Prioritize meaningful coverage over percentage targets. Do not write tests only to increase coverage numbers.

## CI Integration

All tests run in CI on every pull request. PRs must pass all tests before merge.

## Related Documents

- [Unit Tests](./unit-tests.md)
- [Integration Tests](./integration-tests.md)
- [E2E Tests](./e2e.md)
- [Test Data](./test-data.md)
