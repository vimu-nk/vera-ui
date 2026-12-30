import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { CaretDown, Check, X } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useMemo } from "react";
import { useFieldContext } from "../field/field";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import {
  chipFieldClass,
  chipInputClass,
  fieldChipClass,
  type InputSize,
  inputActionStyles,
  inputBoxStyles,
} from "../lib/input-styles";
import { Spinner } from "../lib/spinner";
import { useWords } from "../lib/use-words";
import { OptionIcon, OptionName } from "../select/option-label";
import {
  flattenOptions,
  isOptionGroup,
  listboxStyles,
  type SelectItems,
  type SelectOption,
} from "../select/select";
import { comboboxWords } from "./words";

interface Group {
  value: string;
  items: SelectOption[];
}

export interface ComboboxProps {
  /** The options, flat or in groups. */
  items: SelectItems;
  /** Pick several; each choice shows as a removable chip in the field. */
  multiple?: boolean;
  value?: string | string[] | null;
  defaultValue?: string | string[] | null;
  onValueChange?: (value: string | string[] | null) => void;
  /** Called as people type. Fetch matches here for a server search, and set `filter={null}`. */
  onInputValueChange?: (query: string) => void;
  /** Pass `null` when the server already filters the items. */
  filter?: null;
  /** Shows "Searching…" and a spinner, for a server search. */
  loading?: boolean;
  /** @default "Searching…" */
  loadingText?: string;
  /** Shown when nothing matches. @default "No matches." */
  emptyText?: ReactNode;
  placeholder?: string;
  /** 24, 32 or 40px tall (the field grows to fit chips). @default "md" */
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  "aria-label"?: string;
  /** @default "Clear" */
  clearLabel?: string;
  /** @default "Show Options" */
  openLabel?: string;
  className?: string;
}

/**
 * Type to filter a list and choose, for long lists such as people, sites or cost centers.
 * With `multiple`, choices become chips; Backspace removes the last one.
 */
export function Combobox({
  items,
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  onInputValueChange,
  filter,
  loading = false,
  loadingText,
  emptyText,
  placeholder,
  size = "md",
  disabled,
  readOnly,
  required,
  name,
  id,
  "aria-label": ariaLabel,
  clearLabel,
  openLabel,
  className,
}: ComboboxProps): ReactElement {
  const words = useWords("combobox", comboboxWords);
  const field = useFieldContext();
  const box = inputBoxStyles({ size });
  const styles = listboxStyles();
  const all = useMemo(() => flattenOptions(items), [items]);
  const grouped = items.some(isOptionGroup);
  const data: SelectOption[] | Group[] = useMemo(
    () =>
      grouped
        ? items.map((item) =>
            isOptionGroup(item)
              ? { value: item.label, items: [...item.options] }
              : { value: "", items: [item] },
          )
        : all,
    [grouped, items, all],
  );

  const toOption = (v: string) =>
    all.find((option) => option.value === v) ?? { value: v, label: v };
  const toOptions = (v: string | string[] | null | undefined) =>
    v === undefined
      ? undefined
      : v === null
        ? multiple
          ? []
          : null
        : Array.isArray(v)
          ? v.map(toOption)
          : toOption(v);

  const row = (option: SelectOption) => (
    <BaseCombobox.Item
      key={option.value}
      value={option}
      disabled={option.disabled}
      className={styles.item()}
    >
      <OptionIcon option={option} className={styles.itemIcon()} />
      <span className={styles.itemText()}>
        <OptionName option={option} />
        {option.description && (
          <span className={styles.itemDescription()}>{option.description}</span>
        )}
      </span>
      <BaseCombobox.ItemIndicator className={styles.check()}>
        <Icon icon={Check} size="sm" weight="bold" />
      </BaseCombobox.ItemIndicator>
    </BaseCombobox.Item>
  );

  const input = (hasChips: boolean) => (
    <BaseCombobox.Input
      id={id}
      aria-label={ariaLabel}
      placeholder={hasChips ? " " : placeholder}
      className={cn(
        box.input(),
        multiple && (hasChips ? chipInputClass : "h-5 ps-1.75 pointer-coarse:h-6"),
      )}
    />
  );

  return (
    <BaseCombobox.Root
      items={data as never}
      multiple={multiple}
      value={toOptions(value) as never}
      defaultValue={toOptions(defaultValue) as never}
      onValueChange={(next: SelectOption | SelectOption[] | null) =>
        onValueChange?.(
          Array.isArray(next) ? next.map((option) => option.value) : (next?.value ?? null),
        )
      }
      onInputValueChange={(query) => onInputValueChange?.(query)}
      itemToStringLabel={(option: SelectOption) => option.label}
      itemToStringValue={(option: SelectOption) => option.value}
      isItemEqualToValue={(a: SelectOption, b: SelectOption) => a.value === b.value}
      filter={filter}
      disabled={disabled}
      readOnly={readOnly}
      required={required ?? field.required}
      name={name}
    >
      <BaseCombobox.InputGroup
        className={cn(box.box(), multiple && chipFieldClass, className)}
      >
        {multiple ? (
          <BaseCombobox.Value>
            {(selected: SelectOption[]) => (
              <BaseCombobox.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
                {selected.map((option) => (
                  <BaseCombobox.Chip
                    key={option.value}
                    aria-label={option.label}
                    className={cn(
                      fieldChipClass,
                      "outline-none focus-visible:outline-2 focus-visible:outline-focus data-[highlighted]:outline-2 data-[highlighted]:outline-focus",
                    )}
                  >
                    {option.label}
                    <BaseCombobox.ChipRemove
                      aria-label={words.remove(option.label)}
                      className={cn(
                        inputActionStyles({ size: "sm" }),
                        "hover:bg-chip-remove-hover",
                      )}
                    >
                      <Icon icon={X} weight="bold" />
                    </BaseCombobox.ChipRemove>
                  </BaseCombobox.Chip>
                ))}
                {input(selected.length > 0)}
              </BaseCombobox.Chips>
            )}
          </BaseCombobox.Value>
        ) : (
          input(false)
        )}
        {loading && <Spinner className="size-icon-sm shrink-0 text-input-icon" />}
        <BaseCombobox.Clear
          aria-label={clearLabel ?? words.clear}
          className={cn(inputActionStyles({ size }), "-me-1")}
        >
          <Icon icon={X} weight="bold" />
        </BaseCombobox.Clear>
        <BaseCombobox.Trigger
          aria-label={openLabel ?? words.showOptions}
          className={cn(inputActionStyles({ size }), "-me-1")}
        >
          <Icon
            icon={CaretDown}
            className="transition-transform duration-fast-02 in-data-[popup-open]:rotate-180"
          />
        </BaseCombobox.Trigger>
      </BaseCombobox.InputGroup>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner
          sideOffset={4}
          collisionPadding={8}
          className="z-(--vera-z-popover) outline-none"
        >
          <BaseCombobox.Popup className={cn(styles.popup(), "empty:hidden")}>
            <BaseCombobox.Status
              className={cn(styles.empty(), "flex items-center gap-2 empty:hidden")}
            >
              {loading ? (
                <>
                  <Spinner className="size-icon-sm" />
                  {loadingText ?? words.searching}
                </>
              ) : null}
            </BaseCombobox.Status>
            {!loading && (
              <BaseCombobox.Empty className={cn(styles.empty(), "empty:hidden")}>
                {emptyText ?? words.noMatches}
              </BaseCombobox.Empty>
            )}
            <BaseCombobox.List>
              {grouped
                ? (group: Group) => (
                    <BaseCombobox.Group key={group.value || "ungrouped"} items={group.items}>
                      {group.value && (
                        <BaseCombobox.GroupLabel className={styles.groupLabel()}>
                          {group.value}
                        </BaseCombobox.GroupLabel>
                      )}
                      <BaseCombobox.Collection>
                        {(option: SelectOption) => row(option)}
                      </BaseCombobox.Collection>
                    </BaseCombobox.Group>
                  )
                : (option: SelectOption) => row(option)}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  );
}
