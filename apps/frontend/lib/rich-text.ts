const EMPTY_RICH_TEXT_PATTERN = /^(?:<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>)+$/i;

export function isRichTextHtml(value: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

export function toEditorContent(value: string | null | undefined): string {
  if (!value || isRichTextEmpty(value)) {
    return '';
  }

  if (isRichTextHtml(value)) {
    return value;
  }

  return value;
}

export function isSameEditorValue(editorHtml: string, externalValue: string): boolean {
  const nextValue = externalValue || '';

  if (editorHtml === nextValue) {
    return true;
  }

  if (!nextValue) {
    return isRichTextEmpty(editorHtml);
  }

  if (!isRichTextHtml(nextValue)) {
    const editorText = editorHtml
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    return editorText === nextValue.trim();
  }

  return false;
}

export function isRichTextEmpty(value: string | null | undefined): boolean {
  if (!value) {
    return true;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return true;
  }

  if (EMPTY_RICH_TEXT_PATTERN.test(trimmed)) {
    return true;
  }

  const textOnly = trimmed
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return textOnly.length === 0;
}

export function normalizeRichText(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();

  if (isRichTextEmpty(trimmed)) {
    return null;
  }

  return trimmed;
}
