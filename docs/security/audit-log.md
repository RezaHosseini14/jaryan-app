# Audit Log

## Purpose

Define audit logging standards for tracking critical operations across the platform.

## Principle

Critical entities and operations must support auditing. Never lose history of important changes.

## What to Audit

### Financial Operations

- Created by, updated by, approved by, deleted by
- Amount changes
- Status transitions
- Approval workflow steps

### Inventory Operations

- Asset creation, transfer, status change
- Warehouse movements
- All inventory changes with full history

### User Operations

- Login attempts (success and failure)
- Role and permission changes
- Password changes
- Account creation and deactivation

### Content Operations

- Publish, unpublish, archive actions
- Content creation and deletion

## Audit Record Structure

Each audit entry should include:

| Field | Description |
|-------|-------------|
| `id` | Unique audit entry ID |
| `action` | Action performed (create, update, delete, approve) |
| `entityType` | Type of entity affected |
| `entityId` | ID of affected entity |
| `userId` | User who performed the action |
| `changes` | Before/after values (JSON) |
| `ipAddress` | Request IP address |
| `timestamp` | When the action occurred |

## Rules

- Audit logs are append-only — never modify or delete audit records
- Never log sensitive data (passwords, tokens, full credit card numbers)
- Retain audit logs according to compliance requirements
- Make audit logs queryable for administrators

## Related Documents

- [Security](./security.md)
- [Accounting](../business/accounting.md)
- [Inventory](../business/inventory.md)
- [Logging](../devops/logging.md)
