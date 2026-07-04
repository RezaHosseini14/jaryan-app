# Module Boundaries

## Purpose

Define boundaries between business modules so features remain independent, testable, and maintainable.

## Principle

Each business module is a self-contained unit with a clear responsibility. Modules communicate through well-defined interfaces, never through shared mutable state or duplicated logic.

## Dependency Direction

```
UI
  ↓
Feature
  ↓
Service
  ↓
Repository
  ↓
Database
```

Dependencies always flow downward. Never create circular dependencies.

## Module Independence

| Module | Responsibility | Must Not Contain |
|--------|---------------|------------------|
| Events | Event content management | Accounting, inventory, notification logic |
| Inventory | Asset and warehouse management | Accounting logic |
| Accounting | Financial transactions and approvals | Event or inventory logic |
| Media | File upload and storage | Business-specific upload logic |
| Notifications | Message delivery | Direct sending from other modules' controllers |
| Auth | Authentication and authorization | Business logic |

## Shared Services

Some modules provide cross-cutting services used by others:

- **Media** — all file uploads go through the Media module
- **Notifications** — all notifications go through the Notification Service
- **Auth** — centralized authentication and RBAC

Business modules call shared services; they never reimplement shared functionality.

## Communication Rules

1. **Export only what is needed** — NestJS modules export only required providers.
2. **No direct database access across modules** — use the owning module's service.
3. **No duplicated business logic** — if logic exists in one module, import and reuse it.
4. **Events over tight coupling** — prefer domain events or service calls over reaching into another module's repository.

## Frontend Boundaries

Frontend features mirror backend boundaries:

- Each feature owns its components, hooks, services, and types
- Shared UI components live in the design system, not inside features
- API services are feature-scoped; shared HTTP client configuration is global

## When Adding a New Module

1. Identify the business domain.
2. Check if an existing module already covers it.
3. Define the module's public interface (exported services).
4. Document the module's responsibilities and boundaries.
5. Update this document if boundaries change.

## Related Documents

- [Architecture](./architecture.md)
- [Backend](./backend.md)
- [Shared Packages](./shared-packages.md)
