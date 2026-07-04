# Integration Tests

## Purpose

Define integration testing standards for API endpoints and module interactions.

## Focus

Integration tests verify:

- API endpoints (request → response)
- Database interactions (real test database)
- Module integration (service + repository + database)
- Authentication and authorization guards

## Setup

- Use a dedicated test database (not development or production)
- Reset database state between tests
- Seed minimal required data (roles, permissions)

## Example

```typescript
describe('POST /api/v1/events', () => {
  it('should create event when authenticated with permission', async () => {
    const token = await getAuthToken('event-manager');

    const response = await request(app)
      .post('/api/v1/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Concert', startDate: '2026-08-01' });

    expect(response.status).toBe(201);
    expect(response.body.data.title).toBe('Concert');
  });

  it('should return 403 when user lacks permission', async () => {
    const token = await getAuthToken('user');

    const response = await request(app)
      .post('/api/v1/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Concert', startDate: '2026-08-01' });

    expect(response.status).toBe(403);
  });
});
```

## What to Test

- Happy path (valid request → expected response)
- Validation errors (invalid input → 400)
- Authentication (no token → 401)
- Authorization (wrong permission → 403)
- Not found (invalid ID → 404)

## Rules

- Use real database with test data
- Clean up after each test
- Do not depend on test execution order

## Related Documents

- [Testing Strategy](./testing-strategy.md)
- [Unit Tests](./unit-tests.md)
- [Test Data](./test-data.md)
