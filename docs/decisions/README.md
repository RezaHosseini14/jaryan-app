# Architecture Decision Records

## Purpose

Document significant architectural decisions made during Jaryan development.

## Format

Each decision record follows this template:

```markdown
# ADR-NNN: Title

## Status
Proposed | Accepted | Deprecated | Superseded

## Context
What is the issue that we're seeing that is motivating this decision?

## Decision
What is the change that we're proposing and/or doing?

## Consequences
What becomes easier or more difficult because of this change?
```

## Index

| ADR | Title | Status |
|-----|-------|--------|
| ADR-001 | Feature-first architecture | Accepted |
| ADR-002 | JWT authentication over sessions | Accepted |
| ADR-003 | PostgreSQL with Prisma ORM | Accepted |
| ADR-004 | MinIO for object storage | Accepted |
| ADR-005 | TanStack Query for server state | Accepted |
| ADR-006 | Redux only for client state | Accepted |
| ADR-007 | BullMQ for background jobs | Accepted |
| ADR-008 | NestJS WebSocket for real-time | Accepted |

## ADR-001: Feature-First Architecture

**Status:** Accepted

**Context:** The platform has multiple business domains (events, inventory, accounting) that will grow independently.

**Decision:** Organize all code by business feature, not by file type (components, services, hooks).

**Consequences:** Easier to locate and modify feature code. Requires discipline to avoid cross-feature dependencies.

## ADR-002: JWT Authentication

**Status:** Accepted

**Context:** The platform needs stateless API authentication for SPA and mobile clients.

**Decision:** Use JWT access tokens with refresh token rotation. No session-based authentication.

**Consequences:** Stateless and scalable. Requires careful token storage and refresh handling on the frontend.

## ADR-003: PostgreSQL with Prisma

**Status:** Accepted

**Context:** Need a reliable relational database with type-safe queries.

**Decision:** PostgreSQL as the database, Prisma as the ORM with migration-based schema management.

**Consequences:** Strong typing and migration safety. Team must follow Prisma conventions.

## Adding New ADRs

When making a significant architectural decision:

1. Create a new ADR using the template above
2. Add it to the index table
3. Discuss with the team before marking as Accepted

## Related Documents

- [Architecture](../architecture/architecture.md)
- [Onboarding](../onboarding/README.md)
