# Backend Architecture

## Purpose

Describe the NestJS backend architecture, module structure, and responsibilities of each layer.

## Framework

- **NestJS** — modular, dependency-injected architecture
- **TypeScript** — strict typing throughout
- **Prisma ORM** — database access via repositories

## Architecture Style

- Feature-first modular architecture
- Each business domain owns its module, controller, service, DTO, repository, and validation

## Module Structure

Each feature must contain:

- `module` — NestJS module definition
- `controller` — HTTP request handling
- `service` — business logic
- `dto` — request/response validation
- `repository` — database persistence
- `validators` — reusable validation logic
- `types` — feature-specific types (when needed)

Example:

```
events/
  events.module.ts
  events.controller.ts
  events.service.ts
  events.repository.ts
  dto/
  validators/
```

## Controller

Controllers must stay thin.

Responsibilities:

1. Receive request
2. Validate request (via DTOs and pipes)
3. Call service
4. Return response

Never implement business logic or access the database directly.

## Service

Business logic belongs in services.

- Services should be reusable
- Services should not know about HTTP
- Services coordinate repositories and other services

## Repository

Repositories are responsible for persistence.

- Never query Prisma directly from controllers
- Prefer the repository pattern
- Select only required fields
- Use transactions when necessary

## Validation

- Use DTO validation with `class-validator`
- Reject invalid requests early
- Never trust client data

## NestJS Conventions

| Concern | Mechanism |
|---------|-----------|
| Authentication | Guards |
| Authorization | Guards |
| Ownership checks | Guards |
| Input validation | Pipes / DTOs |
| Logging, mapping, encryption | Interceptors |
| Error handling | Exception Filters |
| Configuration | ConfigModule |

## Dependency Injection

Always use NestJS dependency injection. Never instantiate services manually.

## Modules

Keep modules isolated. Export only what other modules need.

## Related Documents

- [Nest Modules](../backend/nest-modules.md)
- [Services](../backend/services.md)
- [Repositories](../backend/repositories.md)
- [DTOs](../backend/dto.md)
- [Guards](../backend/guards.md)
