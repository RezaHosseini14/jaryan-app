# Accounting

## Purpose

Document the Accounting module for financial management.

## Principle

The Accounting module is independent. Never mix accounting logic with Events or Inventory.

## Responsibilities

| Area | Description |
|------|-------------|
| Expenses | Outgoing financial transactions |
| Income | Incoming financial transactions |
| Petty Cash | Small cash fund management |
| Financial Requests | Expense approval workflow |
| Financial Approvals | Multi-level approval process |
| Attachments | Invoices, receipts, documents |
| Reports | Financial reporting |

## Financial Records

Every transaction must include:

| Field | Description |
|-------|-------------|
| Unique ID | UUID |
| Amount | Transaction amount |
| Currency | Currency code |
| Category | Financial category |
| Description | Transaction description |
| Creator | User who created the record |
| Status | pending, approved, rejected |
| Created At | Creation timestamp |
| Updated At | Last update timestamp |

## Approval Flow

Financial actions may require approval:

- Support configurable approval workflows
- Never hardcode approval logic
- Never bypass approval workflow

## Audit

Every financial operation must be logged:

- Created by, updated by, approved by, deleted by
- Never delete financial records permanently (soft delete only)
- Never lose financial history

## Attachments

Support invoices, receipts, and documents. Files belong to the Media module.

## Permissions

Separate permissions: view, create, edit, delete, approve, export.

## Reports

Support daily, monthly, yearly, and custom date range reports.

## Related Documents

- [Petty Cash](./petty-cash.md)
- [Reports](./reports.md)
- [Permissions](../security/permissions.md)
