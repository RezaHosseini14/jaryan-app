# Imports

## Purpose

Define import organization and dependency rules for consistent, maintainable code.

## Import Order

Group imports in this order, separated by one blank line:

1. React / Next
2. External libraries
3. Shared packages
4. Internal aliases
5. Relative imports
6. Type imports

Example:

```typescript
import { useState } from 'react';

import { useQuery } from '@tanstack/react-query';

import type { IEvent } from '@jaryan/shared';

import { Button } from '@/components/ui/button';

import { EventCard } from './event-card';
```

## Rules

- Avoid deep relative imports. Prefer aliases (`@/features`, `@/components`, `@/services`).
- Never create circular dependencies.
- Remove unused imports.
- Prefer named exports.
- Avoid default exports unless required by the framework (e.g. Next.js pages).
- Import types using `import type { ... }`.

## Related Documents

- [TypeScript](./typescript.md)
- [Folder Rules](./folder-rules.md)
