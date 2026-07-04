# Relations

## Purpose

Define database relationship standards and core entity relationships.

## Rules

- Always define foreign keys explicitly in Prisma schema
- Use cascading carefully — prefer `Restrict` or `SetNull` over `Cascade` for important data
- Never create circular foreign key dependencies
- Define relations in both directions in Prisma

## Core Relationships

### User Relations

```
User ──< Event (createdBy, updatedBy)
User ──< Media (uploadedBy)
User ──< Asset (responsibleUser)
User ──< FinancialRecord (createdBy, approvedBy)
User ──> Role
```

### Event Relations

```
Event ──< EventMedia >── Media
Event ──< EventCategory >── Category
Event ──< EventTag >── Tag
Event ──> User (organizer)
```

### Inventory Relations

```
Warehouse ──< Asset
Category ──< Asset
Asset ──< AssetTransfer (history)
AssetTransfer ──> Warehouse (from, to)
```

### Accounting Relations

```
FinancialRecord ──> Category
FinancialRecord ──< FinancialAttachment >── Media
FinancialRecord ──> User (createdBy, approvedBy)
PettyCash ──> User (custodian)
```

### Media Relations

Media can belong to multiple entity types through junction tables:

```
Media ──< EventMedia >── Event
Media ──< ArticleMedia >── Article
Media ──< FinancialAttachment >── FinancialRecord
```

Avoid duplicated media records. Reference existing media by ID.

## Prisma Example

```prisma
model Event {
  id          String   @id @default(uuid())
  title       String
  createdBy   User     @relation("EventCreator", fields: [createdById], references: [id])
  createdById String
  media       EventMedia[]
}

model EventMedia {
  event     Event  @relation(fields: [eventId], references: [id])
  eventId   String
  media     Media  @relation(fields: [mediaId], references: [id])
  mediaId   String

  @@id([eventId, mediaId])
}
```

## Related Documents

- [Entities](./entities.md)
- [Database](./database.md)
- [Migrations](./migrations.md)
