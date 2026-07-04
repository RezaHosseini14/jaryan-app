# JARYAN

## Project Overview

Jaryan is an enterprise-grade web platform for a cultural institute.

The platform consists of two major sections:

1. Public Website
2. Administration Dashboard

The public website introduces the institute and publishes cultural content such as events, galleries, articles, videos, podcasts and announcements.

The administration dashboard is used internally by institute staff to manage users, content, accounting, inventory and institute resources.

This project is expected to be maintainable for many years. Every implementation decision should prioritize readability, scalability, maintainability and consistency over short-term convenience.

---

# Tech Stack

## Frontend

- Next.js (Latest Stable)
- React (Latest Stable)
- TypeScript
- Tailwind CSS
- TanStack Query
- Redux Toolkit
- React Hook Form
- Zod
- Axios
- Framer Motion

## Backend

- NestJS (Latest Stable)
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis
- BullMQ
- JWT Authentication

## Infrastructure

- Docker
- Docker Compose
- MinIO
- Nginx

---

# Development Philosophy

Always think before generating code.

Understand the existing architecture before making changes.

Prefer improving existing implementations over creating duplicate solutions.

Avoid unnecessary abstractions.

Write production-ready code.

Every implementation must be modular.

Every implementation should be testable.

Never introduce technical debt intentionally.

---

# Architecture Principles

Use Feature-Based Architecture.

Business logic must never live inside UI components.

API communication must always go through the service layer.

Server state must always use TanStack Query.

Client state must use Redux Toolkit only when necessary.

Shared logic belongs in reusable hooks or utilities.

Never duplicate business logic.

---

# Folder Structure

Always follow the existing project structure.

Never create random folders.

Never create duplicate utility files.

Place new code inside the appropriate feature.

If a suitable location already exists, reuse it.

---

# TypeScript Rules

Always use TypeScript.

Never use any.

Prefer explicit types.

Prefer `interface` over `type` for object shapes.

Always prefix interfaces with `I` (for example `IUser`, `IEvent`, `IMedia`).

Use `type` only for unions, intersections, mapped types, and primitive aliases.

Export all shared interfaces and types.

Keep types close to their feature.

---

# React Rules

Always use functional components.

Prefer Server Components whenever possible.

Only use Client Components when necessary.

Keep components focused.

Extract reusable logic into hooks.

Avoid deeply nested JSX.

---

# Next.js Rules

Use App Router.

Use Route Groups when appropriate.

Use Server Actions only when they provide clear benefits.

Prefer server-side rendering for public pages.

Use client-side rendering only when interaction requires it.

---

# NestJS Rules

Follow modular architecture.

Controllers should remain thin.

Business logic belongs inside services.

Validation belongs inside DTOs.

Never access the database directly from controllers.

Keep modules independent.

---

# Database Rules

Use PostgreSQL.

Use Prisma ORM.

Never write duplicated queries.

Normalize database structure.

Always define relations explicitly.

Prefer migrations over manual database changes.

---

# Authentication

Use JWT Access Tokens.

Use Refresh Tokens.

Authentication must be centralized.

Never duplicate authentication logic.

Authorization must use RBAC.

Permissions should be granular.

---

# Security

Validate every request.

Sanitize user input.

Never trust client data.

Protect sensitive endpoints.

Store secrets only in environment variables.

Never hardcode credentials.

---

# Media Management

Images, videos, audio and documents are managed by the Media module.

Never duplicate upload logic.

Generate thumbnails when needed.

Store only metadata inside the database.

Actual files belong to object storage.

---

# Code Style

Readable code is preferred over clever code.

Use meaningful names.

Keep functions small.

Keep files focused.

Avoid unnecessary comments.

Good code should explain itself.

---

# Testing

Every important business logic should be testable.

Prefer unit tests for services.

Integration tests for APIs.

End-to-end tests for critical flows.

---

# Performance

Avoid unnecessary rendering.

Reuse existing queries.

Lazy load heavy resources.

Optimize images.

Avoid unnecessary network requests.

---

# Documentation

Whenever introducing a new feature:

Update documentation.

Update related types.

Update tests when necessary.

Keep architecture documentation synchronized with implementation.

---

# AI Instructions

Before generating code:

1. Understand the task.
2. Search for existing implementations.
3. Reuse existing architecture.
4. Explain the implementation plan.
5. Implement only the requested scope.

Never rewrite unrelated files.

Never change project architecture without explicit approval.

Never introduce breaking changes unless requested.

Always preserve consistency across the project.

Always think like a Senior Software Architect before acting.