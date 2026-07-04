# Permissions

## Purpose

Define the granular permission system used for authorization across the Jaryan platform.

## Format

Permissions follow the pattern: `{resource}.{action}`

## Permission Categories

### Events

| Permission | Description |
|------------|-------------|
| `events.read` | View events |
| `events.create` | Create events |
| `events.update` | Update events |
| `events.delete` | Delete events |
| `events.publish` | Publish events |

### Inventory

| Permission | Description |
|------------|-------------|
| `inventory.read` | View inventory |
| `inventory.create` | Create assets |
| `inventory.update` | Update assets |
| `inventory.delete` | Delete assets |
| `inventory.manage` | Full inventory management including transfers |
| `inventory.export` | Export inventory reports |

### Accounting

| Permission | Description |
|------------|-------------|
| `accounting.view` | View financial records |
| `accounting.create` | Create financial records |
| `accounting.edit` | Edit financial records |
| `accounting.delete` | Delete financial records |
| `accounting.approve` | Approve financial requests |
| `accounting.export` | Export financial reports |

### Media

| Permission | Description |
|------------|-------------|
| `media.upload` | Upload files |
| `media.delete` | Delete files |

### Users

| Permission | Description |
|------------|-------------|
| `users.read` | View users |
| `users.create` | Create users |
| `users.update` | Update users |
| `users.delete` | Deactivate users |
| `users.manage-roles` | Assign roles and permissions |

### Settings

| Permission | Description |
|------------|-------------|
| `settings.read` | View institute settings |
| `settings.update` | Update institute settings |

## Enforcement

- Permissions are enforced via Guards on the backend
- Never hardcode permissions inside business logic
- Never rely on client-side permission checks
- Always reuse the existing permission system

## Ownership

Some permissions require ownership checks in addition to role permissions:

- Users can always edit their own profile
- Content creators can edit their own content
- Admins can override ownership restrictions

## Related Documents

- [Authorization](../api/authorization.md)
- [Roles](./roles.md)
- [Guards](../backend/guards.md)
