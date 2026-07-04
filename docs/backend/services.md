# Services

## Purpose

Describe the service layer where all business logic lives in the Jaryan backend.

## Responsibilities

Services contain application behavior:

- Business rule enforcement
- Coordination between repositories
- Calling other services (Media, Notifications)
- Transaction management
- Data transformation

## Rules

- Business logic belongs in services, never in controllers
- Services should be reusable across controllers and other services
- Services should not know about HTTP (no `Request`/`Response` objects)
- One service per feature domain

## Structure

```typescript
@Injectable()
export class EventsService {
  constructor(
    private readonly eventsRepository: EventsRepository,
    private readonly mediaService: MediaService,
  ) {}

  async create(dto: CreateEventDto, userId: string): Promise<IEvent> {
    // Business validation
    // Call repository
    // Return result
  }
}
```

## Validation Layers

```
DTO validation (technical)
  ↓
Service validation (business rules)
  ↓
Repository (persistence)
```

## Error Handling

- Throw typed exceptions (`NotFoundException`, `BadRequestException`, etc.)
- Never swallow exceptions
- Return predictable errors

## Testing

Services are the primary target for unit tests. Mock repositories and external services.

## Related Documents

- [Repositories](./repositories.md)
- [DTOs](./dto.md)
- [Backend Architecture](../architecture/backend.md)
