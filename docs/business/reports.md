# Reports

## Purpose

Document reporting capabilities across business modules.

## Report Categories

### Financial Reports (Accounting)

| Report | Description |
|--------|-------------|
| Daily summary | Income and expenses for a day |
| Monthly summary | Monthly financial overview |
| Yearly summary | Annual financial overview |
| Custom range | User-defined date range |
| Category breakdown | Expenses/income by category |
| Approval status | Pending and completed approvals |

### Inventory Reports

| Report | Description |
|--------|-------------|
| Assets by warehouse | Asset count and value per warehouse |
| Assets by category | Distribution across categories |
| Assets by status | Available, borrowed, damaged, etc. |
| Transfer history | Asset movement between warehouses |
| Responsible user | Assets assigned to each user |

## Date Ranges

All reports support:

- Daily
- Monthly
- Yearly
- Custom date range

## Export

Reports can be exported when the user has the appropriate permission (`accounting.export`, `inventory.export`).

Export formats: PDF, Excel (CSV).

## Performance

Large reports should be generated via background jobs (BullMQ) rather than blocking HTTP requests.

## Permissions

Report access is controlled by module-specific permissions. Users see only reports for modules they have access to.

## Related Documents

- [Accounting](./accounting.md)
- [Inventory](./inventory.md)
- [Queues](../backend/queues.md)
