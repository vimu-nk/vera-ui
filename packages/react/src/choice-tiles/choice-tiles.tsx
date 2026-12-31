import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { type ReactElement, type ReactNode, useId } from "react";
import { ErrorText } from "../field/field";
import type { IconComponent } from "../icon/icon";
import { Icon } from "../icon/icon";
import { cn, tv } from "../lib/cn";

const tileStyles = tv({
  slots: {
    grid: "grid gap-3",
    tile: [
      "group/tile relative flex cursor-pointer items-start gap-3 rounded-tile border border-tile-border bg-tile-background p-4 text-start",
      "transition-[background-color,border-color,box-shadow] duration-fast-02 ease-productive-standard",
      "hover:bg-tile-background-hover",
      "data-[checked]:border-tile-border-selected data-[checked]:bg-tile-background-selected",
      // A second pixel of border on the chosen tile, drawn inside so nothing moves.
      "data-[checked]:shadow-[inset_0_0_0_1px_var(--vera-tile-border-selected)]",
      "aria-[invalid=true]:border-input-border-invalid",
      "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
      "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[disabled]:hover:bg-tile-background",
    ],
    icon: "flex h-lh shrink-0 items-center type-heading-compact-01 text-tile-icon group-data-[checked]/tile:text-tile-icon-selected",
    body: "flex min-w-0 flex-1 flex-col gap-1",
    title: "type-heading-compact-01 text-tile-title",
    description: "type-helper-01 text-tile-description",
    meta: "mt-1 type-label-01 text-tile-description",
    radio: [
      "mt-[calc((1lh-1rem)/2)] flex size-4 shrink-0 items-center justify-center type-heading-compact-01 rounded-full border border-choice-border bg-choice-background",
      "transition-colors duration-fast-02",
      "group-data-[checked]/tile:border-choice-background-checked group-data-[checked]/tile:bg-choice-background-checked",
      "after:size-1.5 after:scale-0 after:rounded-full after:bg-choice-mark after:transition-transform after:content-['']",
      "group-data-[checked]/tile:after:scale-100",
    ],
    check: [
      "mt-[calc((1lh-1rem)/2)] flex size-4 shrink-0 items-center justify-center type-heading-compact-01 rounded-choice border border-choice-border bg-choice-background text-choice-mark",
      "transition-colors duration-fast-02",
      "group-data-[checked]/tile:border-transparent group-data-[checked]/tile:bg-choice-background-checked",
    ],
  },
  variants: {
    columns: {
      auto: { grid: "grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]" },
      1: { grid: "grid-cols-1" },
      2: { grid: "grid-cols-1 md:grid-cols-2" },
      3: { grid: "grid-cols-1 md:grid-cols-3" },
      4: { grid: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4" },
    },
  },
  defaultVariants: { columns: "auto" },
});

export interface ChoiceTile {
  value: string;
  /** In Title Case: "Night Shift", "Annual Plan". */
  title: ReactNode;
  description?: ReactNode;
  icon?: IconComponent;
  /** A detail at the bottom, such as a price or count: "12 slots left". */
  meta?: ReactNode;
  disabled?: boolean;
}

interface ChoiceTilesBase {
  /** Names the question, in Title Case: "Choose a Plan". */
  label: ReactNode;
  description?: ReactNode;
  options: readonly ChoiceTile[];
  error?: ReactNode;
  /** How many columns there are. By itself it makes as many as fit. @default "auto" */
  columns?: "auto" | 1 | 2 | 3 | 4;
  disabled?: boolean;
  name?: string;
  className?: string;
}

export interface SingleChoiceTilesProps extends ChoiceTilesBase {
  /** One choice (radio tiles). @default "single" */
  type?: "single";
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export interface MultipleChoiceTilesProps extends ChoiceTilesBase {
  /** Any number of choices (checkbox tiles). */
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type ChoiceTilesProps = SingleChoiceTilesProps | MultipleChoiceTilesProps;

/**
 * Big, card-like choices with a title, description and icon, for decisions that need a few
 * words each: a plan, a shift type, a delivery speed. Single or multiple choice.
 */
export function ChoiceTiles(props: ChoiceTilesProps): ReactElement {
  const { label, description, options, error, columns, disabled, name, className } = props;
  const styles = tileStyles({ columns });
  const descriptionId = useId();
  const errorId = useId();
  const describedBy = [description ? descriptionId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ");
  const multiple = props.type === "multiple";

  const group = multiple ? (
    <BaseCheckboxGroup
      value={props.value}
      defaultValue={props.defaultValue}
      onValueChange={(value) => props.onValueChange?.(value)}
      disabled={disabled}
    />
  ) : (
    <BaseRadioGroup
      value={props.value}
      defaultValue={props.defaultValue}
      onValueChange={(value) => props.onValueChange?.(String(value))}
      disabled={disabled}
      name={name}
    />
  );

  return (
    <BaseFieldset.Root
      render={group}
      aria-describedby={describedBy || undefined}
      data-vera-fieldset=""
      className={cn("m-0 flex min-w-0 flex-col gap-3 border-0 p-0", className)}
    >
      <div className="flex flex-col gap-1">
        <BaseFieldset.Legend
          data-vera-legend=""
          className="type-label-01 font-medium text-field-label"
        >
          {label}
        </BaseFieldset.Legend>
        {description && (
          <p id={descriptionId} className="type-helper-01 text-field-description">
            {description}
          </p>
        )}
      </div>
      <div className={styles.grid()}>
        {options.map((option) => (
          <Tile
            key={option.value}
            option={option}
            multiple={multiple}
            invalid={Boolean(error)}
            name={name}
            styles={styles}
          />
        ))}
      </div>
      {error ? <ErrorText id={errorId}>{error}</ErrorText> : null}
    </BaseFieldset.Root>
  );
}

function Tile({
  option,
  multiple,
  invalid,
  name,
  styles,
}: {
  option: ChoiceTile;
  multiple: boolean;
  invalid: boolean;
  name?: string;
  styles: ReturnType<typeof tileStyles>;
}): ReactElement {
  const titleId = useId();
  const descriptionId = useId();
  const inside = (
    <>
      {option.icon && (
        <span className={styles.icon()}>
          <Icon icon={option.icon} size="lg" />
        </span>
      )}
      <span className={styles.body()}>
        <span id={titleId} className={styles.title()}>
          {option.title}
        </span>
        {option.description && (
          <span id={descriptionId} className={styles.description()}>
            {option.description}
          </span>
        )}
        {option.meta && <span className={styles.meta()}>{option.meta}</span>}
      </span>
      {multiple ? (
        <span aria-hidden="true" className={styles.check()}>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="size-3.5 opacity-0 group-data-[checked]/tile:opacity-100"
          >
            <path
              d="M3.5 8.5l3 3 6-6.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      ) : (
        <span aria-hidden="true" className={styles.radio()} />
      )}
    </>
  );
  const shared = {
    value: option.value,
    disabled: option.disabled,
    "aria-labelledby": titleId,
    "aria-describedby": option.description ? descriptionId : undefined,
    "aria-invalid": invalid || undefined,
    className: styles.tile(),
  };
  return multiple ? (
    <BaseCheckbox.Root {...shared} name={name}>
      {inside}
    </BaseCheckbox.Root>
  ) : (
    <Radio.Root {...shared}>{inside}</Radio.Root>
  );
}
