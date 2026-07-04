# Notifications

## Purpose

Document the Notification Service — the shared service for all message delivery.

## Principle

Business modules must never send notifications directly. Always use the Notification Service.

## Channels

| Channel | Description |
|---------|-------------|
| In-App | Real-time notifications in the dashboard |
| Email | Email delivery |
| SMS | Text message delivery |
| Push | Mobile/browser push notifications |

Design for extensibility — new channels can be added without changing business modules.

## Delivery Modes

| Mode | Description |
|------|-------------|
| Immediate | Send right away |
| Scheduled | Send at a specified time |
| Queue-based | Background delivery via BullMQ |

## Templates

- Use reusable notification templates
- Avoid hardcoded notification messages in business logic
- Support variable interpolation in templates

## User Preferences

Users should configure:

- Enabled channels per notification category
- Notification categories they want to receive

## Retry

- Retry failed deliveries with exponential backoff
- Do not retry indefinitely — move to dead letter after max attempts

## Logging

Track notification lifecycle:

| Status | Description |
|--------|-------------|
| Sent | Dispatched to channel |
| Delivered | Confirmed delivery |
| Failed | Delivery failed |
| Read | User opened notification |

## Performance

Notification sending must not block business operations. Use queues for background delivery.

## Related Documents

- [Queues](../backend/queues.md)
- [WebSocket](../backend/websocket.md)
