import DOMPurify from 'isomorphic-dompurify';

import { isRichTextHtml } from '@/lib/rich-text';
import { cn } from '@/lib/utils';

interface IRichTextContentProps {
  readonly value: string;
  readonly className?: string;
}

export function RichTextContent({ value, className }: IRichTextContentProps) {
  if (!isRichTextHtml(value)) {
    return (
      <p
        className={cn(
          'whitespace-pre-wrap text-base leading-8 text-foreground/90 sm:text-lg sm:leading-9',
          className,
        )}
      >
        {value}
      </p>
    );
  }

  const sanitizedHtml = DOMPurify.sanitize(value, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['data-type', 'data-checked', 'target', 'rel'],
  });

  return (
    <div
      className={cn(
        'rich-text-content text-base leading-8 text-foreground/90 sm:text-lg sm:leading-9',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}
