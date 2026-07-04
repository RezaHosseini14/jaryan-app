# Warehouse

## Purpose

Document warehouse management within the Inventory module.

## Responsibilities

Warehouses represent physical storage locations for institute assets.

### Warehouse Fields

| Field | Description |
|-------|-------------|
| Name | Warehouse name |
| Code | Unique warehouse code |
| Address | Physical location |
| Description | Additional details |
| Manager | Responsible user (User reference) |
| Is Active | Whether the warehouse is in use |

## Asset Assignment

- Each asset belongs to one warehouse at a time
- Asset location is determined by warehouse assignment

## Transfers

Support transferring assets between warehouses:

| Field | Description |
|-------|-------------|
| Asset | Asset being transferred |
| From Warehouse | Source warehouse |
| To Warehouse | Destination warehouse |
| Transferred By | User who initiated transfer |
| Reason | Transfer reason |
| Transferred At | Transfer timestamp |

Track complete transfer history. Never lose movement records.

## Reports

Generate warehouse-specific reports:

- Assets by warehouse
- Transfer history
- Assets by status within warehouse

## Permissions

Managed via inventory permissions (`inventory.manage`, `inventory.read`).

## Related Documents

- [Inventory](./inventory.md)
- [Reports](./reports.md)
