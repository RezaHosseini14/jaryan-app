# Scheduler

## Purpose

Describe scheduled task standards for recurring background operations.

## Technology

Use NestJS `@nestjs/schedule` for cron-based tasks.

## Use Cases

| Task | Schedule | Description |
|------|----------|-------------|
| Token cleanup | Daily | Remove expired refresh tokens |
| Media cleanup | Weekly | Remove orphaned files from storage |
| Report generation | Monthly | Generate scheduled financial reports |
| Notification retry | Every 5 minutes | Retry failed notification deliveries |

## Rules

- Scheduled tasks must be idempotent (safe to run multiple times)
- Log task start, completion, and failures
- Do not run long tasks synchronously — use queues for heavy work
- Handle timezone considerations for institute-specific schedules

## Structure

```typescript
@Injectable()
export class CleanupScheduler {
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async cleanupExpiredTokens(): Promise<void> {
    // Idempotent cleanup logic
  }
}
```

## Error Handling

- Catch and log errors — do not let scheduler crashes go unnoticed
- Alert on repeated scheduler failures

## Related Documents

- [Queues](./queues.md)
- [Notifications](../business/notifications.md)
