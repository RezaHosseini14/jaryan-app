# Glossary

## Purpose

Define key terms used across the Jaryan project documentation.

## Platform Terms

| Term | Definition |
|------|-----------|
| Jaryan | The cultural institute web platform |
| Public Website | The outward-facing site for visitors |
| Dashboard | The internal administration panel for institute staff |
| Institute | The cultural organization using the platform |

## Technical Terms

| Term | Definition |
|------|-----------|
| Feature-first | Code organization by business domain, not file type |
| Server Component | React component rendered on the server (Next.js default) |
| Client Component | React component rendered in the browser (`'use client'`) |
| DTO | Data Transfer Object — validates API request/response data |
| Repository | Data access layer between services and the database |
| Guard | NestJS mechanism for authentication and authorization |
| RBAC | Role-Based Access Control |
| JWT | JSON Web Token used for API authentication |
| Locale | Language and region code used for UI language (`fa`, `en`, `ar`) |
| i18n | Internationalization — multilingual UI and locale-aware routing |
| RTL | Right-to-left text direction used by Persian and Arabic |
| LTR | Left-to-right text direction used by English |
| Theme | Visual mode of the UI (`light` or `dark`) |
| Yekan Bakh | Primary UI font for Persian, Arabic, and Latin text |
| Brand Primary | Official green `#006b3f` |
| Brand Accent | Logo gold `#e8a317` |

## Business Terms

| Term | Definition |
|------|-----------|
| Event | A cultural activity (concert, exhibition, workshop) |
| Article | Written cultural content published on the website |
| Asset | A physical item tracked in inventory (equipment, furniture) |
| Warehouse | A physical storage location for assets |
| Petty Cash | A small cash fund for minor expenses |
| Financial Record | An expense or income transaction |
| Media | Any uploaded file (image, video, audio, document) |

## Infrastructure Terms

| Term | Definition |
|------|-----------|
| MinIO | S3-compatible object storage for media files |
| BullMQ | Redis-based job queue for background processing |
| Prisma | TypeScript ORM for PostgreSQL |
| Docker Compose | Tool for running multi-container development environments |

## Related Documents

- [Vision](./vision.md)
- [Architecture](../architecture/architecture.md)
- [i18n](../frontend/i18n.md)
- [UI](../frontend/ui.md)
