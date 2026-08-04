# Roles

## Purpose

Define system and custom roles used for authorization.

## System Roles

| Role | Notes |
|------|-------|
| `SUPER_ADMIN` | Full access; permission set is locked; only this role may assign/manage other `SUPER_ADMIN` users |
| `ADMIN` | Broad admin access; permissions editable; cannot assign `SUPER_ADMIN` |
| `ACCOUNTANT` | Accounting-focused |
| `EVENT_MANAGER` | Events-focused |
| `INVENTORY_MANAGER` | Inventory-focused |
| `USER` | Minimal defaults |

System roles cannot be deleted. Their names are reserved and cannot be reused for custom roles.

## Custom Roles

Admins with `users.manage-roles` can create roles with any combination of catalog permissions.

Examples:

- `EVENT_EDITOR` → `events.read`, `events.update`
- `INVENTORY_VIEWER` → `inventory.read`

API:

- `GET /roles`, `GET /roles/:id`
- `POST /roles`, `PATCH /roles/:id`, `DELETE /roles/:id`
- `GET /permissions` (checkbox catalog)

Admin UI: `/dashboard/roles`

## Session Note

Changing a role’s permissions does not revoke existing JWTs. Users receive the updated set on the next login or refresh.

## Related Documents

- [Permissions](./permissions.md)
- [Authorization](../api/authorization.md)
