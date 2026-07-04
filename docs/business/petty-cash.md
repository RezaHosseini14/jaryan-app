# Petty Cash

## Purpose

Document petty cash management within the Accounting module.

## Responsibilities

Petty cash manages small cash funds used for minor institute expenses.

### Petty Cash Fund Fields

| Field | Description |
|-------|-------------|
| Name | Fund name |
| Custodian | User responsible for the fund |
| Balance | Current fund balance |
| Currency | Currency code |
| Limit | Maximum fund amount |
| Is Active | Whether the fund is active |

## Operations

| Operation | Description |
|-----------|-------------|
| Disbursement | Pay a small expense from the fund |
| Replenishment | Add money to the fund |
| Reconciliation | Verify fund balance against records |

## Rules

- Every disbursement must be recorded with amount, description, and receipt
- Replenishment requires approval
- Reconciliation must be performed regularly
- Fund balance must never exceed the configured limit
- All operations are audited

## Attachments

Receipts and supporting documents belong to the Media module.

## Approval

Disbursements above a configurable threshold require approval.

## Permissions

Managed via accounting permissions (`accounting.create`, `accounting.approve`).

## Related Documents

- [Accounting](./accounting.md)
- [Reports](./reports.md)
