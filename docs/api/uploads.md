# Uploads

## Purpose

Define file upload standards for the Jaryan API. All uploads go through the Media module.

## Supported File Types

- Images
- Videos
- Audio
- Documents

## Validation

Validate before upload. Always check:

- File size (enforce maximum limits)
- MIME type
- File extension

Reject invalid files immediately.

## Upload Strategy

Support:

- Single upload
- Multiple upload

Design for future chunked uploads for large files.

## File Names

- Never trust client file names
- Generate unique file names server-side
- Preserve original filename as metadata only

## Storage

- Files stored in MinIO (object storage)
- Metadata stored in PostgreSQL
- Never store binary files in the database

## Security

- Never execute uploaded files
- Never expose internal storage paths
- Scan files if antivirus is available
- Validate file type and size on both client and server

## Error Handling

- Provide clear upload error messages
- Retry only when appropriate
- Log upload failures without exposing storage internals

## API Endpoints

Upload endpoints should return media metadata:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "filename": "generated-name.jpg",
    "originalName": "photo.jpg",
    "mimeType": "image/jpeg",
    "size": 102400,
    "path": "media/2026/07/generated-name.jpg"
  }
}
```

## Related Documents

- [Media](../business/media.md)
- [Validation](./validation.md)
- [Encryption](./encryption.md)
