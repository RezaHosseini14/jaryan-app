# Settings

## Purpose

Document institute settings management in the administration dashboard.

## Responsibilities

Settings manage institute-wide configuration used across the platform.

## Setting Categories

| Category | Examples |
|----------|----------|
| General | Institute name, logo, contact information |
| Content | Default event categories, article templates |
| Localization | Default locale, enabled locales |
| Financial | Currency, approval thresholds, fiscal year |
| Inventory | Asset code format, default warehouse |
| Notifications | Default notification templates, enabled channels |
| Security | Session timeout, password policy |

## Localization Settings

| Key | Default | Description |
|-----|---------|-------------|
| `i18n.default_locale` | `fa` | Default public and dashboard locale |
| `i18n.enabled_locales` | `fa,en,ar` | Enabled locales |

Supported locales:

- `fa` — Persian (RTL, default)
- `en` — English (LTR)
- `ar` — Arabic (RTL)

See [i18n](../frontend/i18n.md).

## Setting Fields

| Field | Description |
|-------|-------------|
| Key | Unique setting identifier |
| Value | Setting value (string, number, boolean, JSON) |
| Category | Setting group |
| Description | Human-readable description |
| Updated By | Last user who changed the setting |
| Updated At | Last change timestamp |

## Rules

- Only users with `settings.update` permission can modify settings
- All setting changes must be audited
- Validate setting values before saving
- Cache frequently accessed settings in Redis
- Invalidate cache on setting update

## Permissions

| Permission | Description |
|------------|-------------|
| `settings.read` | View institute settings |
| `settings.update` | Modify institute settings |

## Related Documents

- [Permissions](../security/permissions.md)
- [Audit Log](../security/audit-log.md)
- [i18n](../frontend/i18n.md)
