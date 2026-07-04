# Roles

## Purpose

Define the role hierarchy and responsibilities in the Jaryan RBAC system.

## Roles

| Role | Description |
|------|-------------|
| `SUPER_ADMIN` | Full system access. Manages all modules, users, and settings. |
| `ADMIN` | Institute administration. Manages users, content, and most operations. |
| `ACCOUNTANT` | Financial operations. Manages expenses, income, petty cash, and reports. |
| `EVENT_MANAGER` | Event content management. Creates, edits, and publishes events and related content. |
| `INVENTORY_MANAGER` | Inventory and asset management. Manages warehouses, assets, and transfers. |
| `USER` | Standard user access. Limited to own profile and assigned resources. |

## Role Hierarchy

```
SUPER_ADMIN
  └── ADMIN
        ├── ACCOUNTANT
        ├── EVENT_MANAGER
        ├── INVENTORY_MANAGER
        └── USER
```

Higher roles inherit permissions of lower roles where appropriate.

## Assignment Rules

- Each user has exactly one primary role
- Role assignment is managed by `ADMIN` or `SUPER_ADMIN`
- Role changes must be audited
- Never hardcode role checks in business logic — use the permission system

## Related Documents

- [Authorization](../api/authorization.md)
- [Permissions](./permissions.md)
