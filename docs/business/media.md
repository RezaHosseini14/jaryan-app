# Media

## Purpose

Document the Media module — the shared service for all file uploads and storage.

## Principle

Media is a shared module. Every uploaded file belongs to Media. Never duplicate media handling in other modules.

## Supported Types

| Type | Extensions | Processing |
|------|-----------|------------|
| Image | jpg, png, webp, gif | Thumbnail generation, optimization |
| Video | mp4, webm | Thumbnail generation, duration/resolution metadata |
| Audio | mp3, wav, ogg | Duration, bitrate metadata |
| Document | pdf, docx, xlsx | No processing |

## Storage

- **Files** — MinIO object storage
- **Metadata** — PostgreSQL

Never store binary files in the database.

## Metadata

Each media record includes:

| Field | Description |
|-------|-------------|
| `id` | UUID |
| `filename` | Generated unique name |
| `originalName` | Original upload name |
| `mimeType` | MIME type |
| `size` | File size in bytes |
| `extension` | File extension |
| `path` | Storage path in MinIO |
| `uploadedBy` | User who uploaded |
| `createdAt` | Upload timestamp |

## Relations

Media can belong to:

- Event (cover, gallery, videos)
- Article (images, documents)
- User (avatar)
- Gallery
- Inventory Item (photos)
- Financial Record (invoices, receipts)

Avoid duplicated media records. Reference by ID.

## Deletion

Deleting a media record must also remove the object from MinIO. Keep database and object storage synchronized.

## Related Documents

- [Uploads](../api/uploads.md)
- [Events](./events.md)
