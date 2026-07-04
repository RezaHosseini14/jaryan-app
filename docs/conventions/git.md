# Git Workflow

## Purpose

Define Git workflow, commit standards, and pull request practices.

## Conventional Commits

Follow [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>(<scope>): <description>
```

### Commit Types

| Type | Usage |
|------|-------|
| `feat` | New feature |
| `fix` | Bug fix |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `docs` | Documentation only |
| `test` | Adding or updating tests |
| `chore` | Maintenance tasks |

### Examples

```
feat(events): add event gallery
fix(auth): refresh token validation
refactor(media): simplify upload service
docs(api): update authentication guide
test(events): add unit tests
```

## Commits

- Keep commits small — one logical change per commit.
- Do not mix unrelated changes.
- Never modify unrelated files in a commit.

## Pull Requests

Every PR should:

- Have a clear title
- Describe the purpose
- Reference related issues
- Be reviewable (small, focused diffs)

## Merge Strategy

Prefer **Squash Merge** for feature branches to keep Git history clean.

## Related Documents

- [Branches](./branches.md)
- [Commit Messages](./commit.md)
- [Code Review](./code-review.md)
