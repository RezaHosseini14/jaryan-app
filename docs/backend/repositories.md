# Repositories

## Purpose

Describe the repository layer responsible for database persistence in the Jaryan backend.

## Responsibilities

Repositories handle all database access:

- CRUD operations
- Complex queries
- Transactions
- Soft delete operations

## Rules

- Never query Prisma directly from controllers or services outside the repository
- Select only required fields — avoid over-fetching
- Use transactions when multiple operations must succeed or fail together
- Reuse repository methods — never duplicate queries
- Prefer soft delete for important business entities

## Structure

```typescript
@Injectable()
export class EventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<IEvent | null> {
    return this.prisma.event.findUnique({
      where: { id },
      select: { /* only required fields */ },
    });
  }

  async create(data: CreateEventData): Promise<IEvent> {
    return this.prisma.event.create({ data });
  }
}
```

## Query Guidelines

- Use `select` to fetch only needed fields
- Use `include` sparingly — avoid N+1 queries
- Create indexes for frequently queried columns
- Use pagination for list queries
- Prefer PostgreSQL Full Text Search for search features

## IDs

Use UUID for primary keys unless business requirements specify otherwise.

## Related Documents

- [Database](../database/database.md)
- [Entities](../database/entities.md)
- [Migrations](../database/migrations.md)
- [Services](./services.md)
