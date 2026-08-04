'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { DropdownCaret, type DropdownPosition } from '@/components/ui/dropdown';
import { Icon } from '@/components/ui/icon';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export type { DropdownPosition as SelectPosition };
export type SelectSize = 'sm' | 'md' | 'lg';

export interface ISelectOption<T extends string = string> {
  readonly value: T;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly description?: string;
  readonly disabled?: boolean;
}

interface ISelectProps<T extends string = string> {
  readonly value?: T;
  readonly defaultValue?: T;
  readonly onValueChange?: (value: T | undefined) => void;
  readonly options: readonly ISelectOption<T>[];
  readonly placeholder?: string;
  readonly label?: string;
  readonly id?: string;
  readonly disabled?: boolean;
  readonly size?: SelectSize;
  readonly position?: DropdownPosition;
  readonly offset?: number;
  readonly className?: string;
  readonly triggerClassName?: string;
  readonly contentClassName?: string;
  readonly isClearable?: boolean;
  readonly isSearchable?: boolean;
  readonly searchPlaceholder?: string;
  readonly emptyMessage?: string;
  readonly matchTriggerWidth?: boolean;
  readonly leadingIcon?: ReactNode;
  readonly 'aria-label'?: string;
  readonly renderOption?: (
    option: ISelectOption<T>,
    state: { isSelected: boolean; isHighlighted: boolean },
  ) => ReactNode;
  readonly renderValue?: (option: ISelectOption<T> | undefined) => ReactNode;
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

const TRIGGER_SIZE_CLASSES: Record<SelectSize, string> = {
  sm: 'h-8 text-xs',
  md: 'h-10 text-sm',
  lg: 'h-12 text-base',
};

const TRIGGER_PADDING_CLASSES: Record<SelectSize, string> = {
  sm: 'px-2.5',
  md: 'px-3',
  lg: 'px-4',
};

const CLEAR_SIZE_CLASSES: Record<SelectSize, string> = {
  sm: 'w-8',
  md: 'w-10',
  lg: 'w-12',
};

const CLEAR_ICON_SIZE_CLASSES: Record<SelectSize, string> = {
  sm: 'size-3.5',
  md: 'size-4',
  lg: 'size-4',
};

function getOffsetStyle(position: DropdownPosition, offset: number) {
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

function getNextEnabledIndex<T extends string>(
  options: readonly ISelectOption<T>[],
  currentIndex: number,
  direction: 1 | -1,
): number {
  if (options.length === 0) {
    return -1;
  }

  let index = currentIndex;

  for (let step = 0; step < options.length; step += 1) {
    index = (index + direction + options.length) % options.length;

    if (!options[index]?.disabled) {
      return index;
    }
  }

  return -1;
}

export function Select<T extends string = string>({
  value: controlledValue,
  defaultValue,
  onValueChange,
  options,
  placeholder,
  label,
  id,
  disabled = false,
  size = 'md',
  position = 'bottom-start',
  offset = 6,
  className,
  triggerClassName,
  contentClassName,
  isClearable = false,
  isSearchable = false,
  searchPlaceholder,
  emptyMessage,
  matchTriggerWidth = true,
  leadingIcon,
  'aria-label': ariaLabel,
  renderOption,
  renderValue,
}: ISelectProps<T>) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const listboxId = `${selectId}-listbox`;
  const labelId = label ? `${selectId}-label` : undefined;

  const [uncontrolledValue, setUncontrolledValue] = useState<T | undefined>(defaultValue);
  const isControlled = onValueChange !== undefined || controlledValue !== undefined;
  const rawValue = isControlled ? controlledValue : uncontrolledValue;
  const value = rawValue === '' || rawValue === undefined ? undefined : rawValue;

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!isSearchable || !query) {
      return options;
    }

    return options.filter((option) => option.label.toLowerCase().includes(query));
  }, [isSearchable, options, searchQuery]);

  const setValue = useCallback(
    (nextValue: T | undefined) => {
      if (!isControlled) {
        setUncontrolledValue(nextValue);
      }

      onValueChange?.(nextValue);
    },
    [isControlled, onValueChange],
  );

  const close = useCallback(() => {
    setIsOpen(false);
    setSearchQuery('');
    setHighlightedIndex(-1);
  }, []);

  const open = useCallback(() => {
    if (disabled) {
      return;
    }

    const selectedIndex = filteredOptions.findIndex((option) => option.value === value);
    const firstEnabledIndex = filteredOptions.findIndex((option) => !option.disabled);

    setHighlightedIndex(
      selectedIndex >= 0 && !filteredOptions[selectedIndex]?.disabled
        ? selectedIndex
        : firstEnabledIndex,
    );
    setIsOpen(true);
  }, [disabled, filteredOptions, value]);

  const selectOption = useCallback(
    (option: ISelectOption<T>) => {
      if (option.disabled) {
        return;
      }

      setValue(option.value);
      close();
    },
    [close, setValue],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (isSearchable) {
      searchInputRef.current?.focus();
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        close();
      }
    };

    const handleEscape = (event: globalThis.KeyboardEvent) => {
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
  }, [close, isOpen, isSearchable]);

  useEffect(() => {
    if (!isOpen || highlightedIndex < 0) {
      return;
    }

    optionRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, isOpen]);

  useEffect(() => {
    if (!isOpen || !isSearchable) {
      return;
    }

    setHighlightedIndex(getNextEnabledIndex(filteredOptions, -1, 1));
  }, [filteredOptions, isOpen, isSearchable, searchQuery]);

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) {
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();

      if (!isOpen) {
        open();
        return;
      }

      const direction = event.key === 'ArrowDown' ? 1 : -1;
      setHighlightedIndex((current) =>
        getNextEnabledIndex(filteredOptions, current, direction as 1 | -1),
      );
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();

      if (!isOpen) {
        open();
        return;
      }

      const highlightedOption = filteredOptions[highlightedIndex];

      if (highlightedOption) {
        selectOption(highlightedOption);
      }
      return;
    }

    if (event.key === 'Home' && isOpen) {
      event.preventDefault();
      setHighlightedIndex(getNextEnabledIndex(filteredOptions, -1, 1));
      return;
    }

    if (event.key === 'End' && isOpen) {
      event.preventDefault();
      setHighlightedIndex(getNextEnabledIndex(filteredOptions, filteredOptions.length, -1));
    }
  };

  const handleListboxKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((current) => getNextEnabledIndex(filteredOptions, current, 1));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((current) => getNextEnabledIndex(filteredOptions, current, -1));
      return;
    }

    if (event.key === 'Enter' && highlightedIndex >= 0) {
      event.preventDefault();
      const highlightedOption = filteredOptions[highlightedIndex];

      if (highlightedOption) {
        selectOption(highlightedOption);
      }
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      setHighlightedIndex(getNextEnabledIndex(filteredOptions, -1, 1));
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      setHighlightedIndex(getNextEnabledIndex(filteredOptions, filteredOptions.length, -1));
    }
  };

  const defaultRenderValue = (option: ISelectOption<T> | undefined) => {
    if (!option) {
      return <span className="truncate text-muted-foreground">{placeholder}</span>;
    }

    return (
      <span className="flex min-w-0 items-center gap-2">
        {option.icon ? <span className="shrink-0">{option.icon}</span> : null}
        <span className="truncate">{option.label}</span>
      </span>
    );
  };

  const defaultRenderOption = (
    option: ISelectOption<T>,
    state: { isSelected: boolean; isHighlighted: boolean },
  ) => (
    <>
      <span className="flex min-w-0 flex-1 items-center gap-2">
        {option.icon ? <span className="shrink-0">{option.icon}</span> : null}
        <span className="truncate">{option.label}</span>
      </span>
      {state.isSelected ? (
        <Icon name="check-circle-bold" className="ms-2 shrink-0 text-sm opacity-90" />
      ) : null}
    </>
  );

  const canClear = isClearable && value !== undefined && !disabled;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label ? (
        <Label id={labelId} htmlFor={selectId}>
          {label}
        </Label>
      ) : null}

      <div
        ref={containerRef}
        className={cn('relative inline-flex', matchTriggerWidth && 'w-full')}
      >
        <div
          className={cn(
            'inline-flex w-full items-stretch overflow-hidden rounded-md border border-border bg-background font-medium text-foreground transition-colors',
            'focus-within:ring-2 focus-within:ring-accent/40 focus-within:ring-offset-2 focus-within:ring-offset-background',
            !disabled && 'hover:border-accent/50',
            isOpen && 'border-accent/50',
            disabled && 'pointer-events-none opacity-50',
            TRIGGER_SIZE_CLASSES[size],
            triggerClassName,
          )}
        >
          <button
            id={selectId}
            type="button"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-labelledby={labelId}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-controls={isOpen ? listboxId : undefined}
            onClick={() => {
              if (isOpen) {
                close();
                return;
              }

              open();
            }}
            onKeyDown={handleTriggerKeyDown}
            className={cn(
              'inline-flex min-w-0 flex-1 items-center justify-between bg-transparent text-start text-inherit outline-none disabled:cursor-not-allowed',
              TRIGGER_PADDING_CLASSES[size],
            )}
          >
            <span className="flex min-w-0 flex-1 items-center gap-2">
              {leadingIcon ? (
                <span className="shrink-0 text-muted-foreground">{leadingIcon}</span>
              ) : null}
              {renderValue ? renderValue(selectedOption) : defaultRenderValue(selectedOption)}
            </span>
            <DropdownCaret isOpen={isOpen} className="ms-1 shrink-0 text-base text-muted-foreground" />
          </button>

          {canClear ? (
            <button
              type="button"
              disabled={disabled}
              aria-label="Clear selection"
              className={cn(
                'inline-flex shrink-0 items-center justify-center self-stretch border-s border-border/60 p-0 text-muted-foreground transition-colors',
                'hover:bg-muted/60 hover:text-foreground',
                'disabled:cursor-not-allowed',
                CLEAR_SIZE_CLASSES[size],
              )}
              onMouseDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.stopPropagation();
                setValue(undefined);
                close();
              }}
            >
              <Icon name="close-circle-bold" className={CLEAR_ICON_SIZE_CLASSES[size]} />
            </button>
          ) : null}
        </div>

        {isOpen ? (
          <div
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId ?? selectId}
            tabIndex={-1}
            onKeyDown={handleListboxKeyDown}
            style={getOffsetStyle(position, offset)}
            className={cn(
              'glass-dropdown absolute z-50 min-w-48 overflow-hidden rounded-2xl',
              POSITION_CLASSES[position],
              matchTriggerWidth && 'w-full min-w-0',
              contentClassName,
            )}
          >
            {isSearchable ? (
              <div className="border-b border-border/40 p-2.5">
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  placeholder={searchPlaceholder}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                  }}
                  onMouseDown={(event) => {
                    event.stopPropagation();
                  }}
                  className="h-8 w-full rounded-lg border border-primary/15 bg-primary-soft/70 px-2.5 text-sm text-foreground shadow-inner shadow-primary/5 placeholder:text-muted-foreground transition-colors focus-visible:border-accent/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/25 dark:bg-primary-soft/45"
                />
              </div>
            ) : null}

            <div className="max-h-64 overflow-y-auto p-1.5">
              {filteredOptions.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                  {emptyMessage ?? 'No options found'}
                </p>
              ) : (
                filteredOptions.map((option, index) => {
                  const isSelected = option.value === value;
                  const isHighlighted = index === highlightedIndex;

                  return (
                    <button
                      key={option.value}
                      ref={(element) => {
                        optionRefs.current[index] = element;
                      }}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onMouseEnter={() => {
                        if (!option.disabled) {
                          setHighlightedIndex(index);
                        }
                      }}
                      onClick={() => {
                        selectOption(option);
                      }}
                      className={cn(
                        'flex w-full items-center rounded-lg px-3 py-2 text-start text-sm font-medium transition-colors',
                        option.disabled && 'cursor-not-allowed opacity-50',
                        isSelected
                          ? 'bg-primary-soft font-medium text-primary'
                          : isHighlighted
                            ? 'bg-background/50 text-foreground backdrop-blur-sm'
                            : 'text-foreground hover:bg-background/40 hover:backdrop-blur-sm',
                      )}
                    >
                      {renderOption
                        ? renderOption(option, { isSelected, isHighlighted })
                        : defaultRenderOption(option, { isSelected, isHighlighted })}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
