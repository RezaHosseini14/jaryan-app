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

- Permissions are enforced via `CaslGuard` and `@CheckAbility` on the backend
- Permission strings are mapped to CASL rules in `@jaryan/shared/src/authorization`
- Never hardcode permissions inside business logic
- Never rely on client-side permission checks
- Always reuse the shared CASL ability factory

## CASL Mapping

Each permission string maps to a CASL action and subject. Examples:

| Permission | CASL |
|------------|------|
| `events.read` | `read` on `Event` |
| `inventory.manage` | `manage` on `Asset` |
| `users.manage-roles` | `manageRoles` on `User` |
| `accounting.view` | `view` on `Accounting` |

Inventory read/create/update/delete permissions apply to `Asset`, `AssetCategory`, and `Warehouse`.

## Custom Roles

Roles are managed via `GET/POST/PATCH/DELETE /roles` and the permission catalog via `GET /permissions`.

- Custom roles combine any subset of the catalog above
- Permission strings themselves are not created from the UI
- JWT permissions refresh on login/refresh after a role change

## Ownership

Ownership is applied where it matters for the threat model:

- Users can always edit their own profile (CASL conditions on `User`)
- Changing own email or password requires the current password
- Media delete is limited to the uploader, unless the actor is an admin role
- Events, inventory, and similar modules are shared by permission (not per-creator ownership)
- Admins can override user/media ownership restrictions

## Related Documents

- [Authorization](../api/authorization.md)
- [Roles](./roles.md)
- [Guards](../backend/guards.md)
