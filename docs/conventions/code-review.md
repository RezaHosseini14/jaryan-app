# Code Review

## Purpose

Define code review standards to maintain quality, consistency, and security.

## Review Checklist

### Architecture

- [ ] Code is placed in the correct feature/module
- [ ] No duplicated business logic
- [ ] Dependencies flow downward (UI → Service → Repository → DB)
- [ ] No circular dependencies

### Code Quality

- [ ] TypeScript strict — no `any`, no ignored errors
- [ ] Meaningful names (no `data`, `temp`, `item`)
- [ ] Small, focused functions and files
- [ ] No unnecessary abstractions

### Security

- [ ] All inputs validated
- [ ] Protected endpoints use authentication guards
- [ ] Authorization checks use the permission system
- [ ] No hardcoded secrets
- [ ] No sensitive data in logs

### Frontend

- [ ] Server Components used by default
- [ ] API calls go through service layer
- [ ] Server state uses TanStack Query
- [ ] Forms use React Hook Form + Zod

### Backend

- [ ] Controllers are thin
- [ ] Business logic in services
- [ ] Database access through repositories
- [ ] DTOs validate all input

### Testing

- [ ] Critical business logic has tests
- [ ] Tests follow AAA pattern (Arrange, Act, Assert)
- [ ] Descriptive test names

### Documentation

- [ ] Documentation updated if architecture or APIs changed
- [ ] Types updated for new or changed data models

## Pull Request Requirements

Every PR should:

- Have a clear title describing the change
- Include a description of purpose and approach
- Reference related issues
- Be small and focused enough to review thoroughly
- Pass all CI checks

## Merge

Prefer Squash Merge for feature branches.

## Related Documents

- [Git Workflow](./git.md)
- [Architecture](../architecture/architecture.md)
- [Testing Strategy](../testing/testing-strategy.md)
