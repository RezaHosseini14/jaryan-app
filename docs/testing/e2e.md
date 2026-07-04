# End-to-End Tests

## Purpose

Define end-to-end testing standards for critical user flows.

## Focus

E2E tests cover complete user journeys through the application:

| Flow | Steps |
|------|-------|
| Login | Navigate → enter credentials → verify dashboard |
| Create Event | Login → navigate to events → fill form → submit → verify listing |
| Upload Media | Login → upload file → verify progress → verify media list |
| Approve Expense | Login as accountant → view pending → approve → verify status |

## Technology

Use a browser automation framework (Playwright or Cypress) for E2E tests.

## Environment

- Run against a staging-like environment with seed data
- Use dedicated test accounts with known credentials
- Reset test data between test runs

## Rules

- Test critical flows only — E2E tests are slow and brittle
- Use stable selectors (`data-testid` attributes)
- Avoid testing implementation details
- Keep tests independent

## Example

```typescript
test('admin can create and publish an event', async ({ page }) => {
  await page.goto('/dashboard/login');
  await page.fill('[data-testid="email"]', 'admin@test.com');
  await page.fill('[data-testid="password"]', 'password');
  await page.click('[data-testid="login-button"]');

  await page.goto('/dashboard/events/new');
  await page.fill('[data-testid="title"]', 'Summer Concert');
  await page.click('[data-testid="submit"]');

  await expect(page.locator('[data-testid="event-title"]')).toHaveText('Summer Concert');
});
```

## Related Documents

- [Testing Strategy](./testing-strategy.md)
- [Test Data](./test-data.md)
