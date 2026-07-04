# API Versioning

## Purpose

Define how the Jaryan API is versioned to support backward-compatible evolution.

## Strategy

Use URL path versioning:

```
/api/v1/events
/api/v1/users
/api/v1/inventory
```

## Rules

- All public endpoints must be versioned
- Breaking changes require a new version (`/api/v2/`)
- Non-breaking additions (new optional fields, new endpoints) stay in the current version
- Deprecate old versions with a documented timeline before removal

## Breaking Changes

Examples that require a new version:

- Removing or renaming fields
- Changing field types
- Changing response structure
- Changing authentication mechanism

## Non-Breaking Changes

Examples safe within the current version:

- Adding new optional query parameters
- Adding new endpoints
- Adding new optional response fields

## Documentation

When introducing a new API version:

1. Document all changes from the previous version
2. Provide migration guidance for API consumers
3. Set a deprecation date for the old version

## Related Documents

- [API Design](./api-design.md)
