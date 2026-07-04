# Authorization

## Purpose

Define authorization standards using Role-Based Access Control (RBAC).

## Authentication vs Authorization

- **Authentication** identifies who the user is.
- **Authorization** determines what the user can do.

## Authorization Model

Use RBAC with granular permissions.

### Roles

| Role | Description |
|------|-------------|
| `SUPER_ADMIN` | Full system access |
| `ADMIN` | Institute administration |
| `ACCOUNTANT` | Financial operations |
| `EVENT_MANAGER` | Event content management |
| `INVENTORY_MANAGER` | Inventory and asset management |
| `USER` | Standard user access |

### Permissions

Permissions must be granular. Never hardcode permissions inside business logic.

Examples:

- `events.read`, `events.create`, `events.update`, `events.delete`
- `inventory.manage`
- `accounting.approve`
- `accounting.view`, `accounting.create`, `accounting.edit`, `accounting.delete`, `accounting.export`

## Ownership

Some actions require ownership checks:

- Users may edit only their own profile
- Admins may edit any profile
- Content creators may edit their own content

## Enforcement

- Authorization must use Guards
- Never check permissions inside controllers
- Never rely on client-side authorization
- Always reuse the existing permission system

## Related Documents

- [Authentication](./authentication.md)
- [Roles](../security/roles.md)
- [Permissions](../security/permissions.md)
- [Guards](../backend/guards.md)
