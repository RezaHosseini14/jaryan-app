# Commit Messages

## Purpose

Define commit message standards for clear, searchable Git history.

## Format

Follow Conventional Commits:

```
<type>(<scope>): <description>
```

The description should be concise, in imperative mood, and focus on the **why** when helpful.

## Types

| Type | When to Use |
|------|-------------|
| `feat` | Adding a new feature |
| `fix` | Fixing a bug |
| `refactor` | Restructuring code without behavior change |
| `docs` | Documentation changes only |
| `test` | Adding or updating tests |
| `chore` | Build, CI, or tooling changes |
| `perf` | Performance improvements |

## Scope

The scope should be the affected module or area:

- `auth`, `events`, `media`, `inventory`, `accounting`, `api`, `frontend`, `backend`

## Examples

```
feat(events): add event gallery with media support
fix(auth): validate refresh token expiration
refactor(media): simplify upload service error handling
docs(api): document pagination query parameters
test(events): add unit tests for event creation
```

## Rules

- One logical change per commit.
- Do not mix unrelated changes.
- Keep commits small and reviewable.

## Related Documents

- [Git Workflow](./git.md)
- [Branches](./branches.md)
