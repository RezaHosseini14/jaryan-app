# DTOs

## Purpose

Define Data Transfer Object standards for request validation and response shaping.

## Responsibilities

DTOs validate and shape data at API boundaries:

- Validate incoming request data
- Define response structure
- Reject invalid requests before they reach services

## Rules

- Validate every input using `class-validator` decorators
- Never trust client data
- Keep validation close to DTOs
- Use separate DTOs for create, update, and query operations

## Structure

```
dto/
  create-event.dto.ts
  update-event.dto.ts
  query-events.dto.ts
  event-response.dto.ts
```

## Example

```typescript
export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsUUID()
  coverImageId?: string;
}
```

## Validation Pipeline

```
Request → ValidationPipe → DTO validation → Controller → Service
```

Reject invalid requests immediately with consistent error responses.

## Query DTOs

List endpoints use query DTOs for pagination, filtering, and sorting:

```typescript
export class QueryEventsDto {
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsIn(['createdAt', 'startDate', 'title'])
  sortBy?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';
}
```

## Related Documents

- [Validation](../api/validation.md)
- [API Design](../api/api-design.md)
- [Services](./services.md)
