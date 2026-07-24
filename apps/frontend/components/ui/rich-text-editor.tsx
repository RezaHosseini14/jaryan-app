'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import StarterKit from '@tiptap/starter-kit';

import { Tooltip } from '@/components/ui/tooltip';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { isSameEditorValue, toEditorContent } from '@/lib/rich-text';
import { cn } from '@/lib/utils';

interface IRichTextEditorProps {
  readonly id?: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly className?: string;
}

interface IRichTextToolbarButtonProps {
  readonly label: string;
  readonly isActive?: boolean;
  readonly disabled?: boolean;
  readonly onClick: () => void;
  readonly children: ReactNode;
}

function RichTextToolbarButton({
  label,
  isActive = false,
  disabled = false,
  onClick,
  children,
}: IRichTextToolbarButtonProps) {
  return (
    <Tooltip content={label} side="bottom">
      <span className="inline-flex">
        <button
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={isActive}
          disabled={disabled}
          className={cn(
            'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm transition-colors',
            'text-muted-foreground hover:bg-muted hover:text-foreground',
            'disabled:cursor-not-allowed disabled:opacity-40',
            isActive && 'bg-muted text-foreground',
          )}
          onClick={onClick}
        >
          {children}
        </button>
      </span>
    </Tooltip>
  );
}

function ToolbarDivider() {
  return <span className="mx-0.5 h-5 w-px shrink-0 bg-border/80" aria-hidden="true" />;
}

function LatinLabel({ children }: { readonly children: ReactNode }) {
  return (
    <span dir="ltr" className="rich-text-latin-label font-semibold tracking-tight">
      {children}
    </span>
  );
}

function toggleLink(editor: Editor, promptLabel: string): void {
  const previousUrl = editor.getAttributes('link').href as string | undefined;
  const url = window.prompt(promptLabel, previousUrl ?? 'https://');

  if (url === null) {
    return;
  }

  const trimmedUrl = url.trim();

  if (trimmedUrl.length === 0) {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    return;
  }

  editor.chain().focus().extendMarkRange('link').setLink({ href: trimmedUrl }).run();
}

const richTextShellClassName =
  'w-full rounded-md border border-border bg-background text-sm focus-within:outline-none focus-within:ring-2 focus-within:ring-primary disabled:cursor-not-allowed disabled:opacity-50';

function createRichTextExtensions(placeholder?: string) {
  return [
    StarterKit.configure({
      heading: {
        levels: [1, 2, 3],
      },
    }),
    Underline,
    Highlight.configure({
      multicolor: false,
    }),
    Subscript,
    Superscript,
    Link.configure({
      autolink: true,
      linkOnPaste: true,
      openOnClick: false,
      HTMLAttributes: {
        class: 'rich-text-link',
      },
    }),
    TextAlign.configure({
      types: ['heading', 'paragraph'],
    }),
    TaskList,
    TaskItem.configure({
      nested: true,
    }),
    ...(placeholder
      ? [
          Placeholder.configure({
            placeholder,
            emptyEditorClass: 'is-editor-empty',
          }),
        ]
      : []),
  ];
}

interface IRichTextToolbarProps {
  readonly editor: Editor;
  readonly disabled: boolean;
  readonly t: (key: string) => string;
}

function RichTextToolbar({ editor, disabled, t }: IRichTextToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-0.5 overflow-visible border-b border-border/70 bg-muted/20 px-2 py-1.5">
      <RichTextToolbarButton
        label={t('common.richTextUndo')}
        disabled={disabled || !editor.can().chain().focus().undo().run()}
        onClick={() => editor.chain().focus().undo().run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 7H5v4" />
          <path d="M5 11c1.5-3 4.5-5 8-5 4.4 0 8 3.6 8 8s-3.6 8-8 8a8 8 0 0 1-5.7-2.3" />
        </svg>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextRedo')}
        disabled={disabled || !editor.can().chain().focus().redo().run()}
        onClick={() => editor.chain().focus().redo().run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 7h4v4" />
          <path d="M19 11c-1.5-3-4.5-5-8-5-4.4 0-8 3.6-8 8s3.6 8 8 8a8 8 0 0 0 5.7-2.3" />
        </svg>
      </RichTextToolbarButton>

      <ToolbarDivider />

      <RichTextToolbarButton
        label={t('common.richTextParagraph')}
        isActive={editor.isActive('paragraph')}
        disabled={disabled}
        onClick={() => editor.chain().focus().setParagraph().run()}
      >
        <LatinLabel>P</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextHeading1')}
        isActive={editor.isActive('heading', { level: 1 })}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        <LatinLabel>H1</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextHeading2')}
        isActive={editor.isActive('heading', { level: 2 })}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <LatinLabel>H2</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextHeading3')}
        isActive={editor.isActive('heading', { level: 3 })}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <LatinLabel>H3</LatinLabel>
      </RichTextToolbarButton>

      <ToolbarDivider />

      <RichTextToolbarButton
        label={t('common.richTextBold')}
        isActive={editor.isActive('bold')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <LatinLabel>B</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextItalic')}
        isActive={editor.isActive('italic')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <LatinLabel>I</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextUnderline')}
        isActive={editor.isActive('underline')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <LatinLabel>U</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextStrike')}
        isActive={editor.isActive('strike')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <LatinLabel>S</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextHighlight')}
        isActive={editor.isActive('highlight')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleHighlight().run()}
      >
        <LatinLabel>H</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextCode')}
        isActive={editor.isActive('code')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleCode().run()}
      >
        <LatinLabel>{'</>'}</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextSubscript')}
        isActive={editor.isActive('subscript')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleSubscript().run()}
      >
        <LatinLabel>X₂</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextSuperscript')}
        isActive={editor.isActive('superscript')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleSuperscript().run()}
      >
        <LatinLabel>X²</LatinLabel>
      </RichTextToolbarButton>

      <ToolbarDivider />

      <RichTextToolbarButton
        label={t('common.richTextAlignStart')}
        isActive={editor.isActive({ textAlign: 'left' })}
        disabled={disabled}
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 6h16M4 12h10M4 18h14" />
        </svg>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextAlignCenter')}
        isActive={editor.isActive({ textAlign: 'center' })}
        disabled={disabled}
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 6h16M7 12h10M5 18h14" />
        </svg>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextAlignEnd')}
        isActive={editor.isActive({ textAlign: 'right' })}
        disabled={disabled}
        onClick={() => editor.chain().focus().setTextAlign('right').run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 6h16M10 12h10M6 18h14" />
        </svg>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextAlignJustify')}
        isActive={editor.isActive({ textAlign: 'justify' })}
        disabled={disabled}
        onClick={() => editor.chain().focus().setTextAlign('justify').run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </RichTextToolbarButton>

      <ToolbarDivider />

      <RichTextToolbarButton
        label={t('common.richTextBulletList')}
        isActive={editor.isActive('bulletList')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 6h12M9 12h12M9 18h12" />
          <circle cx="4" cy="6" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextOrderedList')}
        isActive={editor.isActive('orderedList')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10 6h11M10 12h11M10 18h11" />
          <path d="M4 6h1v1H4V6zm0 6h1v1H4v-1zm0 6h1v1H4v-1z" fill="currentColor" stroke="none" />
        </svg>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextTaskList')}
        isActive={editor.isActive('taskList')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleTaskList().run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 7h11M9 12h11M9 17h11" />
          <path d="M5 7.5l1 1 2-2M5 12.5l1 1 2-2M5 17.5l1 1 2-2" />
        </svg>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextBlockquote')}
        isActive={editor.isActive('blockquote')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          <path d="M7 7h4v4H9.5a2.5 2.5 0 0 0 0 5H7V7zm10 0h4v4h-1.5a2.5 2.5 0 0 0 0 5H17V7z" />
        </svg>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextCodeBlock')}
        isActive={editor.isActive('codeBlock')}
        disabled={disabled}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      >
        <LatinLabel>{'{ }'}</LatinLabel>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextHorizontalRule')}
        disabled={disabled}
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      >
        <LatinLabel>—</LatinLabel>
      </RichTextToolbarButton>

      <ToolbarDivider />

      <RichTextToolbarButton
        label={t('common.richTextLink')}
        isActive={editor.isActive('link')}
        disabled={disabled}
        onClick={() => toggleLink(editor, t('common.richTextLinkPrompt'))}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10 14a3.5 3.5 0 0 0 5 0l1.5-1.5a3.5 3.5 0 0 0-5-5L10.5 9" />
          <path d="M14 10a3.5 3.5 0 0 0-5 0L7.5 11.5a3.5 3.5 0 0 0 5 5L13.5 15" />
        </svg>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextUnlink')}
        disabled={disabled || !editor.isActive('link')}
        onClick={() => editor.chain().focus().unsetLink().run()}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10 14a3.5 3.5 0 0 0 5 0l1.5-1.5" />
          <path d="M14 10a3.5 3.5 0 0 0-5 0L7.5 11.5" />
          <path d="M4 4l16 16" />
        </svg>
      </RichTextToolbarButton>
      <RichTextToolbarButton
        label={t('common.richTextClearFormat')}
        disabled={disabled}
        onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
      >
        <LatinLabel>Tx</LatinLabel>
      </RichTextToolbarButton>
    </div>
  );
}

export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder,
  disabled = false,
  className,
}: IRichTextEditorProps) {
  const { t } = useTranslations();
  const lastEmittedValueRef = useRef(value);

  const editor = useEditor({
    extensions: createRichTextExtensions(placeholder),
    content: toEditorContent(value),
    editable: !disabled,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        class: 'rich-text-editor__surface',
      },
    },
    onUpdate: ({ editor: nextEditor }) => {
      const html = nextEditor.getHTML();
      lastEmittedValueRef.current = html;
      onChange(html);
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    editor.setEditable(!disabled);
  }, [disabled, editor]);

  useEffect(() => {
    if (!editor) {
      return;
    }

    const nextValue = value || '';

    if (isSameEditorValue(editor.getHTML(), nextValue)) {
      lastEmittedValueRef.current = nextValue;
      return;
    }

    if (lastEmittedValueRef.current === nextValue) {
      return;
    }

    editor.commands.setContent(toEditorContent(nextValue), { emitUpdate: false });
    lastEmittedValueRef.current = nextValue;
  }, [editor, value]);

  if (!editor) {
    return (
      <div
        className={cn(
          'rich-text-editor min-h-52 animate-pulse',
          richTextShellClassName,
          disabled && 'cursor-not-allowed opacity-50',
          className,
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'rich-text-editor',
        richTextShellClassName,
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
    >
      <RichTextToolbar editor={editor} disabled={disabled} t={t} />
      <EditorContent editor={editor} />
    </div>
  );
}
