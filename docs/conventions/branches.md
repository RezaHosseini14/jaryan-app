# Branch Naming

## Purpose

Define branch naming conventions for consistent Git workflow.

## Format

```
<type>/<short-description>
```

## Branch Types

| Prefix | Usage | Example |
|--------|-------|---------|
| `feature/` | New features | `feature/event-gallery` |
| `bugfix/` | Bug fixes | `bugfix/login` |
| `hotfix/` | Urgent production fixes | `hotfix/security` |
| `refactor/` | Code refactoring | `refactor/auth-service` |
| `docs/` | Documentation changes | `docs/api` |

## Rules

- Use lowercase and hyphens for descriptions.
- Keep branch names short but descriptive.
- One feature or fix per branch.
- Delete branches after merge.

## Related Documents

- [Git Workflow](./git.md)
- [Commit Messages](./commit.md)
