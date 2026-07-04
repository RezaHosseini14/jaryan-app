# Entities

## Purpose

Describe the core database entities in the Jaryan platform.

## Core Entities

### User

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `email` | string | Unique email |
| `passwordHash` | string | Hashed password |
| `firstName` | string | First name |
| `lastName` | string | Last name |
| `roleId` | UUID | FK to Role |
| `isActive` | boolean | Account status |
| `createdAt` | datetime | Creation timestamp |
| `updatedAt` | datetime | Last update timestamp |

### Event

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `title` | string | Event title |
| `slug` | string | URL-friendly slug |
| `summary` | string | Short description |
| `description` | text | Full description |
| `status` | enum | draft, published, archived |
| `startDate` | datetime | Event start |
| `endDate` | datetime | Event end |
| `createdById` | UUID | FK to User |
| `updatedById` | UUID | FK to User |

### Media

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `filename` | string | Generated file name |
| `originalName` | string | Original upload name |
| `mimeType` | string | MIME type |
| `size` | integer | File size in bytes |
| `extension` | string | File extension |
| `path` | string | Storage path in MinIO |
| `uploadedById` | UUID | FK to User |

### Asset (Inventory)

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `code` | string | Unique asset code |
| `name` | string | Asset name |
| `categoryId` | UUID | FK to Category |
| `status` | enum | available, borrowed, damaged, lost, archived |
| `warehouseId` | UUID | FK to Warehouse |
| `responsibleUserId` | UUID | FK to User |
| `purchaseDate` | date | Purchase date |
| `purchasePrice` | decimal | Purchase price |

### FinancialRecord (Accounting)

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `amount` | decimal | Transaction amount |
| `currency` | string | Currency code |
| `categoryId` | UUID | FK to Category |
| `description` | string | Transaction description |
| `status` | enum | pending, approved, rejected |
| `createdById` | UUID | FK to User |
| `approvedById` | UUID | FK to User (nullable) |

## Conventions

- All entities use UUID primary keys
- All entities include `createdAt` and `updatedAt` timestamps
- Important entities support soft delete (`deletedAt`)
- Critical entities support audit fields (`createdById`, `updatedById`)

## Related Documents

- [Relations](./relations.md)
- [Migrations](./migrations.md)
- [Database](./database.md)
