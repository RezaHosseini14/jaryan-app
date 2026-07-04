# Validation

## Purpose

Define input validation standards to reject invalid data as early as possible.

## Goals

Reject invalid input as early as possible. Never trust client data.

## Validation Layers

```
Technical Validation (DTO)
  ↓
Business Validation (Service)
  ↓
Database Operations (Repository)
```

## Backend

- Validate every DTO using `class-validator`
- Reject invalid requests immediately
- Keep validation close to DTOs

## Validation Rules

- Validate type
- Validate length
- Validate format (email, URL, date, etc.)
- Validate ranges (min/max)
- Validate required fields
- Validate optional fields when present

## Sanitization

- Trim strings
- Normalize user input
- Reject dangerous payloads

## Error Response

Return consistent validation errors with field names:

```json
{
  "success": false,
  "message": "Validation failed",
  "data": {
    "errors": [
      { "field": "title", "message": "Title is required" },
      { "field": "startDate", "message": "Start date must be in the future" }
    ]
  }
}
```

Never expose internal implementation details in error messages.

## Frontend

- Use Zod schemas for client-side validation
- Validation schemas belong outside UI components
- Reuse schemas between frontend and backend where possible

## Best Practices

- Centralize reusable validators
- Keep business validation inside services
- Never skip validation, even for internal endpoints

## Related Documents

- [API Design](./api-design.md)
- [DTOs](../backend/dto.md)
