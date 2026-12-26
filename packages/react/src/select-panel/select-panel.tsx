import { CaretDown } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useRef, useState } from "react";
import { Button, type ButtonProps } from "../button/button";
import { Icon, type IconComponent } from "../icon/icon";
import { useCount } from "../lib/count";
import { useWords } from "../lib/use-words";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { type PanelOption, SelectList } from "./select-list";
import { selectPanelWords } from "./words";

export type { PanelOption };

export interface SelectPanelProps {
  /** What is being chosen, in Title Case: "Assignees". On the button and at the top. */
  label: string;
  items: readonly PanelOption[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  /** False to choose just one, which also closes the panel. @default true */
  multiple?: boolean;
  /** An icon on the button. */
  icon?: IconComponent;
  /** A search box. By default, only when there are more than 7 things. */
  searchable?: boolean;
  /** Searches on your server as people type. Give the matches back as `items`. */
  onSearch?: (query: string) => void;
  loading?: boolean;
  /** @default "Search" */
  placeholder?: string;
  /** @default "Nothing matches." */
  emptyText?: ReactNode;
  /** Draws an option your own way, for example a Person. */
  renderItem?: (option: PanelOption) => ReactNode;
  /** Under the list, such as a link to manage labels. */
  footer?: ReactNode;
  /** @default "md" */
  size?: ButtonProps["size"];
  /** @default "secondary" */
  variant?: ButtonProps["variant"];
  /** Your own button in place of the usual one. */
  trigger?: ReactElement;
  /** @default "start" */
  align?: "start" | "center" | "end";
  disabled?: boolean;
  className?: string;
}

/**
 * A button that opens a searchable list to check: assignees, labels, sites. What is already
 * chosen comes first. For choosing in a form, use a Select or a Combobox.
 */
export function SelectPanel({
  label,
  items,
  value: controlled,
  defaultValue = [],
  onValueChange,
  multiple = true,
  icon,
  footer,
  size = "md",
  variant = "secondary",
  trigger,
  align = "start",
  disabled,
  className,
  ...list
}: SelectPanelProps): ReactElement {
  const words = useWords("selectPanel", selectPanelWords);
  const write = useCount();
  const [own, setOwn] = useState<readonly string[]>(defaultValue);
  const value = controlled ?? own;
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const names = value.map((each) => items.find((item) => item.value === each)?.label ?? each);
  const change = (next: string[]) => {
    setOwn(next);
    onValueChange?.(next);
    if (!multiple) setOpen(false);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      {trigger ? (
        <PopoverTrigger disabled={disabled} render={trigger} />
      ) : (
        <PopoverTrigger
          disabled={disabled}
          render={
            <Button
              variant={variant}
              size={size}
              className={className}
              startIcon={icon && <Icon icon={icon} />}
              endIcon={
                <span className="inline-flex transition-transform duration-fast-02 in-data-[popup-open]:rotate-180 reduced-motion:transition-none">
                  <Icon icon={CaretDown} weight="bold" />
                </span>
              }
            />
          }
        >
          {label}
          {names[0] !== undefined && (
            <span className="max-w-40 truncate font-normal text-text-secondary">
              {names[0]}
              {names.length > 1 && ` +${names.length - 1}`}
            </span>
          )}
        </PopoverTrigger>
      )}
      <PopoverContent
        align={align}
        title={label}
        initialFocus={() => panel.current?.querySelector("input") ?? true}
        width="auto"
        className="min-w-(--anchor-width) max-w-80"
      >
        <div ref={panel} className="-mx-4 -mb-4 flex flex-col">
          <SelectList
            {...list}
            label={label}
            items={items}
            value={value}
            onValueChange={change}
            multiple={multiple}
          />
          {(footer || (multiple && value.length > 0)) && (
            <div className="flex min-h-10 items-center justify-between gap-2 border-t border-listbox-border px-3 py-1.5 type-body-compact-01">
              <span className="min-w-0">{footer}</span>
              {multiple && value.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => change([])}>
                  {words.clear(write(value.length))}
                </Button>
              )}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
