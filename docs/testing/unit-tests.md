# Unit Tests

## Purpose

Define unit testing standards for isolated business logic.

## Focus

Unit tests target:

- Services (business logic)
- Utilities and helpers
- Validation logic
- Pure functions

Avoid testing framework internals.

## Naming

Use descriptive test names:

```
should_create_event_when_data_is_valid
should_reject_expense_when_amount_is_negative
should_transfer_asset_between_warehouses
```

## Structure

```typescript
describe('EventsService', () => {
  describe('create', () => {
    it('should create event when data is valid', async () => {
      // Arrange
      const dto = { title: 'Concert', startDate: '2026-08-01' };
      mockRepository.create.mockResolvedValue({ id: 'uuid', ...dto });

      // Act
      const result = await service.create(dto, 'user-id');

      // Assert
      expect(result.title).toBe('Concert');
      expect(mockRepository.create).toHaveBeenCalledOnce();
    });
  });
});
```

## Mocking

- Mock repositories and external services
- Do not mock the service method being tested
- Use dependency injection to inject mocks

## Rules

- One assertion focus per test (multiple expects for one outcome is fine)
- Tests must be independent — no shared mutable state
- Tests must be fast — no real database or network calls
- When adding business logic, add or update unit tests

## Related Documents

- [Testing Strategy](./testing-strategy.md)
- [Integration Tests](./integration-tests.md)
