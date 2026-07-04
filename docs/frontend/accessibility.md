# Accessibility

## Purpose

Define accessibility (a11y) standards for the Jaryan frontend.

## Principle

Accessibility is mandatory, not optional.

## Semantic HTML

Prefer semantic elements:

- `header`, `main`, `section`, `article`, `nav`, `footer`
- Avoid unnecessary `div` wrappers

## Forms

Every input must have:

- A visible `<label>` associated via `htmlFor`/`id`
- A `name` attribute
- An `id` attribute

Display validation messages accessibly using `aria-describedby`.

## Keyboard Navigation

Every interactive element must be keyboard accessible:

| Key | Action |
|-----|--------|
| `Tab` | Move focus forward |
| `Shift + Tab` | Move focus backward |
| `Enter` | Activate button/link |
| `Space` | Activate button, toggle checkbox |
| `Escape` | Close dialog/menu |

## Focus Management

- Visible focus indicators are required
- Never remove outline without a replacement style
- Manage focus when opening/closing dialogs and menus
- Trap focus inside modal dialogs

## ARIA

Use ARIA only when native HTML is insufficient:

- `aria-label` for icon-only buttons
- `aria-labelledby` for complex components
- `aria-describedby` for helper text and errors
- `role` only when no semantic element exists

## Images

- Meaningful images: descriptive `alt` text
- Decorative images: `alt=""`

## Color and Contrast

- Maintain sufficient color contrast (WCAG AA minimum)
- Do not rely only on color to convey meaning
- Verify contrast in both light and dark themes

## Language and Direction

- Set `lang` and `dir` on the document for the active locale
- Language switcher and theme toggle must be keyboard accessible
- Screen readers must receive the correct document language

## Reduced Motion

Respect `prefers-reduced-motion`. Disable non-essential animations.

## Related Documents

- [UI](./ui.md)
- [i18n](./i18n.md)
- [Forms](./forms.md)
- [Components](./components.md)
