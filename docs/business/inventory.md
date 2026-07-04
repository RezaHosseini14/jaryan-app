# Inventory

## Purpose

Document the Inventory module for asset and warehouse management.

## Principle

Inventory is a standalone business module. Never mix inventory logic with accounting.

## Responsibilities

| Area | Description |
|------|-------------|
| Assets | Equipment, products, and institute property |
| Warehouses | Physical storage locations |
| Categories | Asset classification |
| Transfers | Movement between warehouses |

## Asset

Every asset must have:

| Field | Description |
|-------|-------------|
| Code | Unique asset identifier |
| Name | Asset name |
| Category | Asset category |
| Status | Current status |
| Location | Warehouse location |
| Responsible User | Person accountable for the asset |
| Purchase Date | Date of acquisition |
| Purchase Price | Acquisition cost |

Asset codes must be unique. Never rely on names for identification.

## Status

| Status | Description |
|--------|-------------|
| `available` | Ready for use |
| `borrowed` | Currently assigned to someone |
| `damaged` | Needs repair |
| `lost` | Cannot be located |
| `archived` | No longer in active use |

Status values should be configurable.

## Warehouses

- Support multiple warehouses
- Support transfers between warehouses
- Track complete transfer history

## API Features

Support search, filtering, sorting, and pagination.

## Reports

Generate reports by warehouse, category, responsible user, and status.

## Audit

Track all inventory changes. Never lose movement history.

## Related Documents

- [Warehouse](./warehouse.md)
- [Permissions](../security/permissions.md)
- [Audit Log](../security/audit-log.md)
