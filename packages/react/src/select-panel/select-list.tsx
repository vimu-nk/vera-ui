import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Check, MagnifyingGlass } from "@phosphor-icons/react";
import {
  type ReactElement,
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { Spinner } from "../lib/spinner";
import { useWords } from "../lib/use-words";
import { OptionIcon, OptionName } from "../select/option-label";
import { listboxStyles, type SelectOption } from "../select/select";
import { selectPanelWords } from "./words";

export interface PanelOption extends SelectOption {
  /** How many there are, shown at the end. */
  count?: number;
}

export interface SelectListProps {
  /** Names the list and its search box. */
  label: string;
  items: readonly PanelOption[];
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  /** @default true */
  multiple?: boolean;
  /** Shows a search box. By default, only when there are more than 7. */
  searchable?: boolean;
  /** Searches on the server instead. Give the matches back as `items`. */
  onSearch?: (query: string) => void;
  loading?: boolean;
  placeholder?: string;
  emptyText?: ReactNode;
  /** Draws an option your own way, for example with a picture. */
  renderItem?: (option: PanelOption) => ReactNode;
  className?: string;
}

/** A list to check things in, with a search box on top. Lives inside a popover or a panel. */
export function SelectList({
  label,
  items,
  value,
  onValueChange,
  multiple = true,
  searchable = items.length > 7,
  onSearch,
  loading = false,
  placeholder,
  emptyText,
  renderItem,
  className,
}: SelectListProps): ReactElement {
  const words = useWords("selectPanel", selectPanelWords);
  const write = useCount();
  const styles = listboxStyles();
  // What was chosen when the list opened comes first. It stays put while people check, so
  // nothing moves under the pointer.
  const [first] = useState(() => new Set(value));
  // Keeps the names of chosen things that a server search has since left out.
  const [known] = useState(() => new Map<string, PanelOption>());
  for (const item of items) known.set(item.value, item);
  const sorted = useMemo(
    () =>
      multiple && first.size > 0 && items.length > 7
        ? [
            ...items.filter((item) => first.has(item.value)),
            ...items.filter((item) => !first.has(item.value)),
          ]
        : [...items],
    [items, first, multiple],
  );
  // The list is as wide as its longest option, and keeps that width while people search.
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (el && searchable) el.style.minWidth = `min(${el.offsetWidth}px, 100vw - 1rem)`;
  }, [searchable]);
  const chosen = value.map((each) => known.get(each) ?? { value: each, label: each });

  return (
    <BaseCombobox.Root
      inline
      open
      items={sorted}
      multiple={multiple as true}
      value={(multiple ? chosen : (chosen[0] ?? null)) as PanelOption[]}
      onValueChange={(next: PanelOption[] | PanelOption | null) =>
        onValueChange(
          (Array.isArray(next) ? next : next ? [next] : []).map((option) => option.value),
        )
      }
      onInputValueChange={(query, details) => {
        // Choosing something also writes in the box; only typing is a search.
        if (details.reason === "input-change" || details.reason === "input-clear")
          onSearch?.(query);
      }}
      filter={onSearch ? null : undefined}
      itemToStringLabel={(option: PanelOption) => option.label}
      isItemEqualToValue={(a: PanelOption, b: PanelOption) => a.value === b.value}
      autoHighlight
    >
      <div ref={root} className={cn("flex min-h-0 flex-col text-listbox-item-text", className)}>
        <div
          className={cn(
            "flex items-center gap-2 border-b border-listbox-border px-3",
            // The box is always there: arrow keys and typing work even in a short list.
            !searchable && "sr-only",
          )}
        >
          <Icon icon={MagnifyingGlass} size="sm" className="shrink-0 text-listbox-item-icon" />
          <BaseCombobox.Input
            aria-label={words.searchIn(label)}
            placeholder={placeholder ?? words.searchPlaceholder}
            className="h-10 min-w-0 flex-1 bg-transparent type-body-compact-01 text-listbox-item-text outline-none placeholder:text-input-placeholder max-md:text-[1rem]"
          />
          {loading && <Spinner className="size-icon-sm shrink-0 text-listbox-item-icon" />}
        </div>
        <BaseCombobox.Status className="sr-only">
          {loading ? words.searching : ""}
        </BaseCombobox.Status>
        <BaseCombobox.Empty className={cn(styles.empty(), "px-3 empty:hidden")}>
          {loading ? words.searching : (emptyText ?? words.noMatches)}
        </BaseCombobox.Empty>
        <BaseCombobox.List
          aria-label={label}
          className="max-h-72 overflow-y-auto overscroll-contain p-1 data-empty:hidden max-md:max-h-[50dvh]"
        >
          {(option: PanelOption) => (
            <BaseCombobox.Item
              key={option.value}
              value={option}
              disabled={option.disabled}
              className={cn(styles.item(), "group/item")}
            >
              {multiple && (
                <span
                  aria-hidden="true"
                  className="flex size-4 shrink-0 items-center justify-center rounded-choice border border-choice-border bg-choice-background text-choice-mark group-data-[selected]/item:border-transparent group-data-[selected]/item:bg-choice-background-checked"
                >
                  <BaseCombobox.ItemIndicator>
                    <Icon icon={Check} size={12} weight="bold" />
                  </BaseCombobox.ItemIndicator>
                </span>
              )}
              {renderItem ? (
                <span className="min-w-0 flex-1">{renderItem(option)}</span>
              ) : (
                <>
                  <OptionIcon option={option} className={styles.itemIcon()} />
                  <span className={styles.itemText()}>
                    <OptionName option={option} />
                    {option.description && (
                      <span className={styles.itemDescription()}>{option.description}</span>
                    )}
                  </span>
                </>
              )}
              {option.count !== undefined && (
                <span className="shrink-0 type-label-01 text-filter-count tabular-nums">
                  {write(option.count)}
                </span>
              )}
              {!multiple && (
                <BaseCombobox.ItemIndicator className={styles.check()}>
                  <Icon icon={Check} size="sm" weight="bold" />
                </BaseCombobox.ItemIndicator>
              )}
            </BaseCombobox.Item>
          )}
        </BaseCombobox.List>
      </div>
    </BaseCombobox.Root>
  );
}
