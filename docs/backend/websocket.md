# WebSocket

## Purpose

Define WebSocket standards for real-time communication in the Jaryan backend.

## Technology

Use NestJS WebSocket Gateway for real-time communication.

## Use Cases

| Feature | Description |
|---------|-------------|
| Notifications | Real-time in-app notifications |
| Live updates | Event status changes, inventory updates |
| Presence | User online/offline status |
| Progress | Upload and processing progress |

Do not use WebSocket for standard CRUD operations.

## Authentication

- Authenticate every socket connection
- Reject unauthenticated clients
- Support token refresh if required

## Authorization

- Validate permissions before joining rooms or receiving events
- Never trust client-side permissions

## Rooms

Use rooms to isolate communication:

| Room Pattern | Purpose |
|-------------|---------|
| `user:{id}` | User-specific notifications |
| `event:{id}` | Event live updates |
| `inventory:{warehouseId}` | Warehouse inventory changes |

Never broadcast sensitive data globally.

## Event Names

Use descriptive, namespaced event names:

- `event.created`
- `event.updated`
- `notification.created`
- `inventory.updated`

## Message Structure

Every message should include:

```json
{
  "event": "notification.created",
  "data": { },
  "timestamp": "2026-07-03T12:00:00Z"
}
```

Keep payloads minimal.

## Connection Handling

Handle connect, disconnect, and reconnect gracefully. Recover from temporary network failures.

## Rules

- Gateways coordinate communication only
- Business logic must remain in services
- Reuse existing gateway and event patterns

## Related Documents

- [Notifications](../business/notifications.md)
- [Authentication](../api/authentication.md)
