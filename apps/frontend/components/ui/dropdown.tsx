'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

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

interface IFloatingCoords {
  readonly top: number;
  readonly left: number;
  readonly width?: number;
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
  readonly caret: ReactNode;
  readonly triggerProps: {
    readonly onClick: () => void;
    readonly 'aria-haspopup': 'menu';
    readonly 'aria-expanded': boolean;
    readonly 'aria-controls': string;
    readonly disabled?: boolean;
  };
}

export type DropdownCaretSide = 'start' | 'end' | 'left' | 'right';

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
  /** Render menu into document.body with fixed positioning. Defaults to true. */
  readonly usePortal?: boolean;
  /** Whether to pass a caret node to the trigger via `caret`. Defaults to false. */
  readonly hasCaret?: boolean;
  /** Logical (`start`/`end`) or physical (`left`/`right`) caret placement. Defaults to `end`. */
  readonly caretSide?: DropdownCaretSide;
  readonly caretClassName?: string;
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

const VIEWPORT_PADDING = 8;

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

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function computePortalCoords(
  position: DropdownPosition,
  triggerRect: DOMRect,
  menuWidth: number,
  menuHeight: number,
  offset: number,
  isRtl: boolean,
  matchTriggerWidth: boolean,
): IFloatingCoords {
  const width = matchTriggerWidth ? triggerRect.width : menuWidth;
  const startX = isRtl ? triggerRect.right - width : triggerRect.left;
  const endX = isRtl ? triggerRect.left : triggerRect.right - width;
  const centerX = triggerRect.left + (triggerRect.width - width) / 2;
  const centerY = triggerRect.top + (triggerRect.height - menuHeight) / 2;
  const startY = triggerRect.top;
  const endY = triggerRect.bottom - menuHeight;

  let top = 0;
  let left = 0;

  switch (position) {
    case 'top':
      top = triggerRect.top - menuHeight - offset;
      left = centerX;
      break;
    case 'top-start':
      top = triggerRect.top - menuHeight - offset;
      left = startX;
      break;
    case 'top-end':
      top = triggerRect.top - menuHeight - offset;
      left = endX;
      break;
    case 'bottom':
      top = triggerRect.bottom + offset;
      left = centerX;
      break;
    case 'bottom-start':
      top = triggerRect.bottom + offset;
      left = startX;
      break;
    case 'bottom-end':
      top = triggerRect.bottom + offset;
      left = endX;
      break;
    case 'start':
      top = centerY;
      left = isRtl ? triggerRect.right + offset : triggerRect.left - width - offset;
      break;
    case 'start-top':
      top = startY;
      left = isRtl ? triggerRect.right + offset : triggerRect.left - width - offset;
      break;
    case 'start-bottom':
      top = endY;
      left = isRtl ? triggerRect.right + offset : triggerRect.left - width - offset;
      break;
    case 'end':
      top = centerY;
      left = isRtl ? triggerRect.left - width - offset : triggerRect.right + offset;
      break;
    case 'end-top':
      top = startY;
      left = isRtl ? triggerRect.left - width - offset : triggerRect.right + offset;
      break;
    case 'end-bottom':
      top = endY;
      left = isRtl ? triggerRect.left - width - offset : triggerRect.right + offset;
      break;
  }

  const maxLeft = window.innerWidth - width - VIEWPORT_PADDING;
  const maxTop = window.innerHeight - menuHeight - VIEWPORT_PADDING;

  return {
    top: clamp(top, VIEWPORT_PADDING, Math.max(VIEWPORT_PADDING, maxTop)),
    left: clamp(left, VIEWPORT_PADDING, Math.max(VIEWPORT_PADDING, maxLeft)),
    width: matchTriggerWidth ? triggerRect.width : undefined,
  };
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
  usePortal = true,
  hasCaret = false,
  caretSide = 'end',
  caretClassName,
}: IDropdownProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [isMounted, setIsMounted] = useState(false);
  const [portalCoords, setPortalCoords] = useState<IFloatingCoords | null>(null);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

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
    setIsMounted(true);
  }, []);

  const updatePortalPosition = useCallback(() => {
    const triggerElement = containerRef.current;
    const menuElement = menuRef.current;

    if (!triggerElement || !menuElement) {
      return;
    }

    const triggerRect = triggerElement.getBoundingClientRect();
    const menuRect = menuElement.getBoundingClientRect();
    const isRtl = getComputedStyle(triggerElement).direction === 'rtl';

    setPortalCoords(
      computePortalCoords(
        position,
        triggerRect,
        menuRect.width,
        menuRect.height,
        offset,
        isRtl,
        matchTriggerWidth,
      ),
    );
  }, [matchTriggerWidth, offset, position]);

  useLayoutEffect(() => {
    if (!isOpen || !usePortal) {
      setPortalCoords(null);
      return;
    }

    updatePortalPosition();

    const handleReposition = () => {
      updatePortalPosition();
    };

    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [isOpen, updatePortalPosition, usePortal]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;

      if (containerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }

      close();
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

  const menuClassName = cn(
    'glass-dropdown z-[80] min-w-48 overflow-hidden rounded-2xl',
    usePortal ? 'fixed' : cn('absolute', POSITION_CLASSES[position]),
    matchTriggerWidth && !usePortal && 'w-full min-w-0',
    contentClassName,
  );

  const menuStyle: CSSProperties | undefined = usePortal
    ? {
        top: portalCoords?.top ?? -9999,
        left: portalCoords?.left ?? -9999,
        width: portalCoords?.width,
        visibility: portalCoords ? 'visible' : 'hidden',
      }
    : getOffsetStyle(position, offset);

  const menu = isOpen ? (
    <div
      ref={menuRef}
      id={menuId}
      role="menu"
      style={menuStyle}
      className={menuClassName}
    >
      {children}
    </div>
  ) : null;

  return (
    <DropdownContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        className={cn(
          'relative inline-flex',
          !usePortal && 'z-40',
          matchTriggerWidth && 'w-full',
          className,
        )}
      >
        {trigger({
          isOpen,
          menuId,
          caret: hasCaret ? (
            <DropdownCaret isOpen={isOpen} side={caretSide} className={caretClassName} />
          ) : null,
          triggerProps: {
            onClick: toggle,
            'aria-haspopup': 'menu',
            'aria-expanded': isOpen,
            'aria-controls': menuId,
            disabled: isDisabled,
          },
        })}

        {usePortal && isMounted && menu
          ? createPortal(menu, document.body)
          : menu}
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
  /** Logical (`start`/`end`) or physical (`left`/`right`) placement inside a flex trigger. */
  readonly side?: DropdownCaretSide;
}

const CARET_SIDE_CLASSES: Record<DropdownCaretSide, string> = {
  start: 'me-auto',
  end: 'ms-auto',
  left: 'mr-auto rtl:ml-auto rtl:mr-0',
  right: 'ml-auto rtl:mr-auto rtl:ml-0',
};

export function DropdownCaret({ isOpen, className, side }: IDropdownCaretProps) {
  return (
    <Icon
      name="alt-arrow-down-bold"
      className={cn(
        'shrink-0 text-muted-foreground transition-transform duration-200',
        side && CARET_SIDE_CLASSES[side],
        isOpen && 'rotate-180',
        className,
      )}
    />
  );
}
