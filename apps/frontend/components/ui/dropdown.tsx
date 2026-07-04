'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';

import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

export type DropdownPosition =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'start'
  | 'start-top'
  | 'start-bottom'
  | 'end'
  | 'end-top'
  | 'end-bottom';

interface IDropdownContextValue {
  readonly isOpen: boolean;
  readonly menuId: string;
  readonly close: () => void;
}

const DropdownContext = createContext<IDropdownContextValue | null>(null);

function useDropdownContext(): IDropdownContextValue {
  const context = useContext(DropdownContext);

  if (!context) {
    throw new Error('Dropdown compound components must be used within Dropdown');
  }

  return context;
}

export interface IDropdownTriggerProps {
  readonly isOpen: boolean;
  readonly menuId: string;
  readonly triggerProps: {
    readonly onClick: () => void;
    readonly 'aria-haspopup': 'menu';
    readonly 'aria-expanded': boolean;
    readonly 'aria-controls': string;
    readonly disabled?: boolean;
  };
}

interface IDropdownProps {
  readonly trigger: (props: IDropdownTriggerProps) => ReactElement;
  readonly children: ReactNode;
  readonly position?: DropdownPosition;
  readonly offset?: number;
  readonly className?: string;
  readonly contentClassName?: string;
  readonly isOpen?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (isOpen: boolean) => void;
  readonly isDisabled?: boolean;
  readonly matchTriggerWidth?: boolean;
  readonly closeOnSelect?: boolean;
}

const POSITION_CLASSES: Record<DropdownPosition, string> = {
  top: 'bottom-full start-1/2 -translate-x-1/2',
  'top-start': 'bottom-full start-0',
  'top-end': 'bottom-full end-0',
  bottom: 'top-full start-1/2 -translate-x-1/2',
  'bottom-start': 'top-full start-0',
  'bottom-end': 'top-full end-0',
  start: 'end-full top-1/2 -translate-y-1/2',
  'start-top': 'end-full top-0',
  'start-bottom': 'end-full bottom-0',
  end: 'start-full top-1/2 -translate-y-1/2',
  'end-top': 'start-full top-0',
  'end-bottom': 'start-full bottom-0',
};

function getOffsetStyle(position: DropdownPosition, offset: number): CSSProperties {
  if (position.startsWith('top')) {
    return { marginBottom: offset };
  }

  if (position.startsWith('bottom')) {
    return { marginTop: offset };
  }

  if (position.startsWith('start')) {
    return { marginInlineEnd: offset };
  }

  return { marginInlineStart: offset };
}

export function Dropdown({
  trigger,
  children,
  position = 'bottom-start',
  offset = 8,
  className,
  contentClassName,
  isOpen: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  isDisabled = false,
  matchTriggerWidth = false,
  closeOnSelect = true,
}: IDropdownProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const setIsOpen = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  const close = useCallback(() => {
    setIsOpen(false);
  }, [setIsOpen]);

  const toggle = useCallback(() => {
    if (isDisabled) {
      return;
    }

    setIsOpen(!isOpen);
  }, [isDisabled, isOpen, setIsOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        close();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [close, isOpen]);

  const contextValue = useMemo<IDropdownContextValue>(
    () => ({
      isOpen,
      menuId,
      close: closeOnSelect ? close : () => undefined,
    }),
    [close, closeOnSelect, isOpen, menuId],
  );

  return (
    <DropdownContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        className={cn('relative inline-flex', matchTriggerWidth && 'w-full', className)}
      >
        {trigger({
          isOpen,
          menuId,
          triggerProps: {
            onClick: toggle,
            'aria-haspopup': 'menu',
            'aria-expanded': isOpen,
            'aria-controls': menuId,
            disabled: isDisabled,
          },
        })}

        {isOpen && (
          <div
            id={menuId}
            role="menu"
            style={getOffsetStyle(position, offset)}
            className={cn(
              'glass-dropdown absolute z-50 min-w-48 overflow-hidden rounded-2xl',
              POSITION_CLASSES[position],
              matchTriggerWidth && 'w-full min-w-0',
              contentClassName,
            )}
          >
            {children}
          </div>
        )}
      </div>
    </DropdownContext.Provider>
  );
}

interface IDropdownHeaderProps {
  readonly children: ReactNode;
  readonly className?: string;
}

export function DropdownHeader({ children, className }: IDropdownHeaderProps) {
  return (
    <div
      className={cn(
        'border-b border-border/40 bg-background/20 px-4 py-3 backdrop-blur-sm',
        className,
      )}
    >
      {children}
    </div>
  );
}

interface IDropdownLabelProps {
  readonly children: ReactNode;
  readonly className?: string;
}

export function DropdownLabel({ children, className }: IDropdownLabelProps) {
  return (
    <p className={cn('mb-2 px-1 text-xs font-medium text-muted-foreground', className)}>
      {children}
    </p>
  );
}

interface IDropdownSectionProps {
  readonly children: ReactNode;
  readonly className?: string;
}

export function DropdownSection({ children, className }: IDropdownSectionProps) {
  return <div className={cn('space-y-3 p-3', className)}>{children}</div>;
}

interface IDropdownSeparatorProps {
  readonly className?: string;
}

export function DropdownSeparator({ className }: IDropdownSeparatorProps) {
  return <div className={cn('border-t border-border/40', className)} />;
}

interface IDropdownItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly isActive?: boolean;
  readonly isDestructive?: boolean;
}

export function DropdownItem({
  className,
  isActive = false,
  isDestructive = false,
  onClick,
  children,
  ...props
}: IDropdownItemProps) {
  const { close } = useDropdownContext();

  return (
    <button
      type="button"
      role="menuitem"
      onClick={(event) => {
        onClick?.(event);
        close();
      }}
      className={cn(
        'flex w-full items-center rounded-lg px-3 py-2 text-start text-sm font-medium transition-colors',
        isDestructive
          ? 'text-destructive hover:bg-destructive/10'
          : isActive
            ? 'bg-primary/90 text-primary-foreground shadow-sm backdrop-blur-sm'
            : 'text-foreground hover:bg-background/50 hover:backdrop-blur-sm',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface IDropdownFooterProps {
  readonly children: ReactNode;
  readonly className?: string;
}

export function DropdownFooter({ children, className }: IDropdownFooterProps) {
  return (
    <div
      className={cn(
        'border-t border-border/40 bg-background/15 p-3 backdrop-blur-sm',
        className,
      )}
    >
      {children}
    </div>
  );
}

interface IDropdownCaretProps {
  readonly isOpen: boolean;
  readonly className?: string;
}

export function DropdownCaret({ isOpen, className }: IDropdownCaretProps) {
  return (
    <Icon
      name="caret"
      className={cn(
        'shrink-0 text-muted-foreground transition-transform duration-200',
        isOpen && 'rotate-180',
        className,
      )}
    />
  );
}
