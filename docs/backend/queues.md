# Queues

## Purpose

Describe background job processing using BullMQ and Redis in the Jaryan backend.

## Technology

- **BullMQ** — job queue library
- **Redis** — queue backend and job storage

## Use Cases

| Job Type | Examples |
|----------|----------|
| Notifications | Email, SMS, push notification delivery |
| Media processing | Thumbnail generation, video transcoding |
| Reports | Generate large export files |
| Cleanup | Remove orphaned media files |

## Rules

- Heavy work must not block HTTP request/response cycle
- Use queues for background delivery (notifications, media processing)
- Notification sending must not block business operations
- Retry failed jobs with exponential backoff
- Do not retry indefinitely — set maximum retry attempts

## Job Structure

```typescript
interface INotificationJob {
  userId: string;
  channel: 'email' | 'sms' | 'push' | 'in-app';
  template: string;
  data: Record<string, unknown>;
}
```

## Error Handling

- Log failed jobs with context
- Move permanently failed jobs to a dead letter queue
- Alert on repeated failures

## Related Documents

- [Scheduler](./scheduler.md)
- [Notifications](../business/notifications.md)
- [Media](../business/media.md)
