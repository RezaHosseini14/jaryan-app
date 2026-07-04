# Guards

## Purpose

Describe authentication, authorization, and ownership guards in the Jaryan backend.

## Guard Types

| Guard | Purpose |
|-------|---------|
| `AuthGuard` | Verify JWT access token |
| `RolesGuard` | Check user role |
| `PermissionsGuard` | Check granular permissions |
| `OwnershipGuard` | Verify resource ownership |

## Authentication Guard

Every protected route must use an authentication guard:

```typescript
@UseGuards(AuthGuard)
@Get('profile')
getProfile(@CurrentUser() user: IUser) {
  return this.usersService.getProfile(user.id);
}
```

Never trust client-side authentication state.

## Authorization Guard

Check permissions before allowing actions:

```typescript
@UseGuards(AuthGuard, PermissionsGuard)
@RequirePermissions('events.create')
@Post()
create(@Body() dto: CreateEventDto) {
  return this.eventsService.create(dto);
}
```

Never check permissions inside controllers. Always use guards.

## Ownership Guard

Some actions require ownership verification:

- Users editing their own profile
- Content creators editing their own content

## Rules

- Guards run before the controller method
- Combine guards as needed: `AuthGuard` + `PermissionsGuard`
- Reuse existing guards — never create duplicate authorization logic
- Return `401` for authentication failures, `403` for authorization failures

## Related Documents

- [Authentication](../api/authentication.md)
- [Authorization](../api/authorization.md)
- [Permissions](../security/permissions.md)
