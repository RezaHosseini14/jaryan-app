# React Query

## Purpose

Define TanStack Query standards for server state management in the Jaryan frontend.

## Principle

Use TanStack Query for **all server state**. Never store API data in Redux.

## Query Keys

Centralize query keys by feature:

```typescript
export const eventKeys = {
  all: ['events'] as const,
  lists: () => [...eventKeys.all, 'list'] as const,
  list: (filters: IEventFilters) => [...eventKeys.lists(), filters] as const,
  details: () => [...eventKeys.all, 'detail'] as const,
  detail: (id: string) => [...eventKeys.details(), id] as const,
};
```

## Query Hooks

Always create reusable query hooks. Never call `queryFn` directly inside components.

```typescript
export function useEvents(filters: IEventFilters) {
  return useQuery({
    queryKey: eventKeys.list(filters),
    queryFn: () => eventsService.getAll(filters),
  });
}
```

## Mutation Hooks

```typescript
export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: eventsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
    },
  });
}
```

## Error Handling

Handle API errors consistently. Expose friendly error messages to users.

## Loading States

- Use `isLoading` and `isFetching` appropriately
- Use skeleton components for large content areas

## Cache

- Configure `staleTime` intentionally per query type
- Avoid disabling cache without reason
- Prefetch pages likely to be visited next

## Hydration

Use hydration with Server Components whenever possible for faster initial render.

## Optimistic Updates

Use optimistic updates only when they improve UX. Always rollback on failure.

## Related Documents

- [State Management](./state-management.md)
- [Performance](./performance.md)
- [Features](./features.md)
