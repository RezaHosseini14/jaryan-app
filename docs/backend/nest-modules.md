# NestJS Modules

## Purpose

Describe how NestJS modules are structured and organized in the Jaryan backend.

## Module Structure

Each feature is a self-contained NestJS module:

```typescript
@Module({
  imports: [/* dependent modules */],
  controllers: [EventsController],
  providers: [EventsService, EventsRepository],
  exports: [EventsService],
})
export class EventsModule {}
```

## Module Types

| Type | Location | Purpose |
|------|----------|---------|
| Feature modules | `src/features/` | Business domain logic |
| Shared modules | `src/shared/` | Cross-cutting concerns |
| Config module | `src/config/` | Application configuration |

## Rules

- Keep modules isolated
- Export only what other modules need
- Import shared modules (Auth, Media) rather than duplicating logic
- One module per business domain

## Dependency Injection

- Always use NestJS DI
- Never instantiate services manually
- Register all providers in the module

## Module Registration

Feature modules are registered in the root `AppModule`:

```typescript
@Module({
  imports: [
    ConfigModule,
    AuthModule,
    EventsModule,
    InventoryModule,
    AccountingModule,
    MediaModule,
    NotificationsModule,
  ],
})
export class AppModule {}
```

## Related Documents

- [Services](./services.md)
- [Module Boundaries](../architecture/module-boundaries.md)
- [Backend Architecture](../architecture/backend.md)
