import { Select as BaseSelect } from "@base-ui/react/select";
import { CaretDown, CaretUp, Check } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { useFieldContext } from "../field/field";
import { Icon, type IconComponent } from "../icon/icon";
import { cn, tv } from "../lib/cn";
import { type InputSize, inputBoxStyles } from "../lib/input-styles";
import type { Tone } from "../lib/tones";
import { useWords } from "../lib/use-words";
import type { TagColor } from "../tag/tag";
import { popupMotion } from "../tooltip/tooltip";
import { OptionIcon, OptionName } from "./option-label";
import { selectWords } from "./words";

export interface SelectOption<Value extends string = string> {
  value: Value;
  /** In Title Case for names ("Finance Team"), as written for data ("New York"). */
  label: string;
  /** A second line, such as an employee's role. */
  description?: string;
  icon?: IconComponent;
  /** Shows the option as a status, in the list and once chosen: "success" for Paid. */
  tone?: Tone;
  /** Shows the option as a tag, for a category without a good or bad side. */
  color?: TagColor;
  disabled?: boolean;
}

export interface SelectOptionGroup<Value extends string = string> {
  /** The group heading, in Title Case. */
  label: string;
  options: readonly SelectOption<Value>[];
}

export type SelectItems<Value extends string = string> = readonly (
  | SelectOption<Value>
  | SelectOptionGroup<Value>
)[];

export function isOptionGroup<Value extends string>(
  item: SelectOption<Value> | SelectOptionGroup<Value>,
): item is SelectOptionGroup<Value> {
  return "options" in item;
}

export function flattenOptions<Value extends string>(
  items: SelectItems<Value>,
): SelectOption<Value>[] {
  return items.flatMap((item) => (isOptionGroup(item) ? [...item.options] : [item]));
}

/** The trigger look shared by Select and the Date Range Picker: an input box that is a button. */
export const pickerTriggerClass = [
  "cursor-pointer select-none text-start",
  "outline-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
  "data-[invalid]:border-input-border-invalid",
  "data-[disabled]:cursor-not-allowed data-[disabled]:border-input-border-disabled data-[disabled]:bg-input-background-disabled data-[disabled]:text-input-text-disabled",
  "data-[popup-open]:border-input-border-hover",
].join(" ");

/** Popup and option styles shared by Select and Combobox. */
export const listboxStyles = tv({
  slots: {
    popup: [
      "max-h-[min(var(--available-height),24rem)] min-w-(--anchor-width) max-w-[min(var(--available-width),28rem)]",
      "overflow-y-auto overscroll-contain rounded-listbox border border-listbox-border bg-listbox-background p-1",
      "text-listbox-item-text shadow-overlay outline-none",
      popupMotion,
    ],
    item: [
      "relative flex min-h-control-md cursor-pointer select-none items-center gap-2 rounded-control px-2 py-1.5",
      "type-body-compact-01 outline-none pointer-coarse:min-h-control-lg",
      "data-[highlighted]:bg-listbox-item-background-hover",
      "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
    ],
    itemIcon: "shrink-0 text-listbox-item-icon",
    itemText: "flex min-w-0 flex-1 flex-col",
    itemDescription: "type-helper-01 text-listbox-item-description",
    check: "ms-auto flex size-4 shrink-0 items-center justify-center text-listbox-check",
    groupLabel: "px-2 pt-2 pb-1 type-label-01 font-medium text-listbox-group-label",
    separator: "-mx-1 my-1 h-px bg-listbox-border",
    empty: "px-2 py-3 type-body-compact-01 text-listbox-empty",
  },
});

interface SelectOne<Value extends string> {
  /** Pick several. The trigger shows the first and a count of the rest. */
  multiple?: false;
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value | null) => void;
}

interface SelectSeveral<Value extends string> {
  /** Pick several. The trigger shows the first and a count of the rest. */
  multiple: true;
  value?: Value[];
  defaultValue?: Value[];
  onValueChange?: (value: Value[]) => void;
}

/** One value, or a list of them with `multiple`. The values are those of the options. */
export type SelectProps<Value extends string = string> = SelectBase<Value> &
  (SelectOne<Value> | SelectSeveral<Value>);

interface SelectBase<Value extends string> {
  /** The options, flat or in groups. */
  items: SelectItems<Value>;
  /** Shown before anything is chosen, such as "Choose a Department". */
  placeholder?: string;
  /** 24, 32 or 40px tall. @default "md" */
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  /** Names the select when there is no Field label. */
  "aria-label"?: string;
  /** Classes for the trigger. */
  className?: string;
  /** Draws the chosen value, for example with an avatar. */
  renderValue?: (selected: SelectOption<Value>[]) => ReactNode;
}

/**
 * Choose from a list that opens below the field. Typing jumps to matching options. For long
 * lists, or when people know what they want to type, use a Combobox.
 */
export function Select<Value extends string = string>(
  props: SelectBase<Value> & SelectSeveral<Value>,
): ReactElement;
export function Select<Value extends string = string>(
  props: SelectBase<Value> & SelectOne<Value>,
): ReactElement;
// Two forms above, so TypeScript never reads a list of values as one value. This one is for both.
export function Select<Value extends string = string>(props: SelectProps<Value>): ReactElement;
export function Select<Value extends string = string>({
  items,
  placeholder,
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  size = "md",
  disabled,
  readOnly,
  required,
  name,
  id,
  "aria-label": ariaLabel,
  className,
  renderValue,
}: SelectProps<Value>): ReactElement {
  const words = useWords("select", selectWords);
  const field = useFieldContext();
  const all = flattenOptions(items);
  const box = inputBoxStyles({ size });
  const styles = listboxStyles();
  const find = (v: string) => all.find((option) => option.value === v);

  return (
    <BaseSelect.Root
      items={all.map((option) => ({ value: option.value, label: option.label }))}
      multiple={multiple}
      value={value as never}
      defaultValue={defaultValue as never}
      onValueChange={(next) => (onValueChange as ((next: unknown) => void) | undefined)?.(next)}
      disabled={disabled}
      readOnly={readOnly}
      required={required ?? field.required}
      name={name}
      id={id}
    >
      <BaseSelect.Trigger
        aria-label={ariaLabel}
        className={cn(box.box(), pickerTriggerClass, "justify-between", className)}
      >
        <BaseSelect.Value className="flex min-w-0 flex-1 items-center gap-2 truncate data-[placeholder]:text-input-placeholder">
          {(selected: string | string[] | null) => {
            const chosen = (Array.isArray(selected) ? selected : selected ? [selected] : [])
              .map(find)
              .filter((option) => option !== undefined);
            if (chosen.length === 0) return placeholder ?? words.placeholder;
            if (renderValue) return renderValue(chosen);
            const [first] = chosen;
            return (
              <>
                {first && (
                  <>
                    <OptionIcon option={first} className="text-input-icon" />
                    <OptionName option={first} />
                  </>
                )}
                {chosen.length > 1 && (
                  <span className="shrink-0 rounded-indicator bg-chip-background px-1.5 type-label-01 tabular-nums text-chip-text">
                    +{chosen.length - 1}
                  </span>
                )}
              </>
            );
          }}
        </BaseSelect.Value>
        <BaseSelect.Icon
          className={cn(
            box.icon(),
            "transition-transform duration-fast-02 in-data-[popup-open]:rotate-180",
          )}
        >
          <Icon icon={CaretDown} />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          alignItemWithTrigger={false}
          sideOffset={4}
          collisionPadding={8}
          className="z-(--vera-z-popover) outline-none"
        >
          <BaseSelect.Popup className={styles.popup()}>
            <BaseSelect.ScrollUpArrow className="sticky top-0 z-10 flex h-5 w-full items-center justify-center bg-listbox-background text-listbox-item-icon">
              <Icon icon={CaretUp} size="xs" weight="bold" />
            </BaseSelect.ScrollUpArrow>
            <BaseSelect.List>
              {items.map((item, index) =>
                isOptionGroup(item) ? (
                  <BaseSelect.Group key={item.label}>
                    {index > 0 && <BaseSelect.Separator className={styles.separator()} />}
                    <BaseSelect.GroupLabel className={styles.groupLabel()}>
                      {item.label}
                    </BaseSelect.GroupLabel>
                    {item.options.map((option) => (
                      <SelectRow key={option.value} option={option} styles={styles} />
                    ))}
                  </BaseSelect.Group>
                ) : (
                  <SelectRow key={item.value} option={item} styles={styles} />
                ),
              )}
            </BaseSelect.List>
            <BaseSelect.ScrollDownArrow className="sticky bottom-0 z-10 flex h-5 w-full items-center justify-center bg-listbox-background text-listbox-item-icon">
              <Icon icon={CaretDown} size="xs" weight="bold" />
            </BaseSelect.ScrollDownArrow>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}

function SelectRow({
  option,
  styles,
}: {
  option: SelectOption;
  styles: ReturnType<typeof listboxStyles>;
}): ReactElement {
  return (
    <BaseSelect.Item
      value={option.value}
      disabled={option.disabled}
      label={option.label}
      className={styles.item()}
    >
      <OptionIcon option={option} className={styles.itemIcon()} />
      <span className={styles.itemText()}>
        <BaseSelect.ItemText className="flex min-w-0 flex-col">
          <OptionName option={option} />
        </BaseSelect.ItemText>
        {option.description && (
          <span className={styles.itemDescription()}>{option.description}</span>
        )}
      </span>
      <BaseSelect.ItemIndicator className={styles.check()}>
        <Icon icon={Check} size="sm" weight="bold" />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}
