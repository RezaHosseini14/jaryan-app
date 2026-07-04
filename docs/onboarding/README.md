# Onboarding

## Purpose

Guide new contributors through setting up and understanding the Jaryan project.

## Prerequisites

- Node.js (LTS)
- Docker and Docker Compose
- Git
- A code editor (VS Code or Cursor recommended)

## Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd jaryan

# Copy environment variables
cp .env.example .env

# Start infrastructure services
docker compose up -d

# Install dependencies
npm install

# Run database migrations
npm run db:migrate

# Seed development data
npm run db:seed

# Start development servers
npm run dev
```

## Project Structure

| Directory | Description |
|-----------|-------------|
| `apps/frontend/` | Next.js public website and dashboard |
| `apps/backend/` | NestJS API server |
| `packages/shared/` | Shared types, validators, utilities |
| `docs/` | Project documentation |
| `.cursor/rules/` | AI coding rules and standards |

## Key Documentation

Start with these documents:

1. [Architecture](../architecture/architecture.md) — system overview
2. [Folder Structure](../architecture/folder-structure.md) — where code lives
3. [Git Workflow](../conventions/git.md) — how to commit and create PRs
4. [TypeScript](../conventions/typescript.md) — coding standards
5. [AGENTS.md](../../AGENTS.md) — AI and development guidelines

## Development Workflow

1. Create a feature branch from `main`
2. Read related documentation and existing code
3. Implement changes following project conventions
4. Write tests for business logic
5. Update documentation if architecture or APIs changed
6. Create a pull request with clear description
7. Address review feedback
8. Squash merge after approval

## Getting Help

- Check [Troubleshooting](./../troubleshooting/README.md) for common issues
- Review [Architecture Decision Records](../decisions/README.md) for past decisions
- Read feature-specific docs in `docs/business/` and `docs/api/`

## Related Documents

- [Architecture](../architecture/architecture.md)
- [Docker](../devops/docker.md)
- [Environments](../devops/environments.md)
