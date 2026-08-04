# Guards

## Purpose

Describe authentication and authorization guards in the Jaryan backend.

## Guard Types

| Guard | Purpose |
|-------|---------|
| `JwtAuthGuard` | Verify JWT access token |
| `CaslGuard` | Check CASL abilities via `@CheckAbility` |
| `RolesGuard` | Check user role (rare; prefer CASL) |
| `ThrottlerGuard` | Rate limiting |

## Authentication Guard

Every protected route must use an authentication guard:

```typescript
@Get('profile')
getProfile(@CurrentUser() user: IUser) {
  return this.usersService.getProfile(user.id);
}
```

Never trust client-side authentication state.

## Authorization Guard

Check abilities before allowing actions:

```typescript
@CheckAbility({ action: 'create', subject: 'Event' })
@Post()
create(@Body() dto: CreateEventDto) {
  return this.eventsService.create(dto);
}
```

For ownership-aware routes:

```typescript
@CheckAbility({ action: 'update', subject: 'User', field: 'id', param: 'id' })
@Patch(':id')
update(@Param('id') id: string, @Body() dto: UpdateUserDto) { ... }
```

Never check permissions inside controllers. Always use guards.

## Ownership

Ownership rules are defined in `@jaryan/shared/src/authorization/create-app-ability.ts` and enforced in services where needed:

- Users with `users.update` can update any user
- Admins can update any user even without `users.update`
- Other users can update only their own profile
- Self email/password changes require `currentPassword`
- Only `SUPER_ADMIN` can assign, demote, deactivate, or delete `SUPER_ADMIN` users
- Media delete requires `media.delete` plus being the uploader (or an admin role)

## Rules

- Guards run before the controller method
- Combine guards as needed: `JwtAuthGuard` + `CaslGuard` (both registered globally)
- Reuse shared CASL rules — never create duplicate authorization logic
- Return `401` for authentication failures, `403` for authorization failures

## Related Documents

- [Authentication](../api/authentication.md)
- [Authorization](../api/authorization.md)
- [Permissions](../security/permissions.md)
