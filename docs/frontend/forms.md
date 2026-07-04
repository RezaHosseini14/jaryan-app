# Forms

## Purpose

Define form architecture and validation standards for the Jaryan frontend.

## Technology

- **React Hook Form** — form state management
- **Zod** — validation schemas

Never build forms manually with raw `useState` for field management.

## Validation

- Validation schemas belong outside UI components
- Reuse schemas between create and edit forms
- Share schemas with backend DTOs where possible

```typescript
const createEventSchema = z.object({
  title: z.string().min(1).max(200),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
});
```

## Reusable Fields

Create reusable form field components:

- `TextField`
- `DatePickerField`
- `SelectField`
- `UploadField`
- `TextareaField`

## Submission

- Disable submit button while loading
- Prevent duplicate submissions
- Show success and error feedback
- Preserve entered values on validation failure

## UX

- Display validation messages consistently below fields
- Focus first invalid field on submit
- Use accessible labels for every input

## Large Forms

Split large forms into sections or steps. Use wizard state (Redux or local state) for multi-step forms.

## Related Documents

- [Validation](../api/validation.md)
- [Accessibility](./accessibility.md)
- [UI](./ui.md)
