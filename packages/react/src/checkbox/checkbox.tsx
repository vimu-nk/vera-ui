import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { type ReactElement, type ReactNode, useId } from "react";
import { ErrorText, useFieldContext } from "../field/field";
import { cn, tv } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { checkboxGroupWords } from "./words";

/** The 16px box shared by Checkbox and the multiple-choice Choice Tiles. */
export const checkboxBoxStyles = tv({
  base: [
    "group/box relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-choice",
    "border border-choice-border bg-choice-background text-choice-mark",
    "transition-[background-color,border-color] duration-fast-02 ease-productive-standard",
    "hover:border-choice-border-hover",
    "data-[checked]:border-transparent data-[checked]:bg-choice-background-checked data-[checked]:hover:bg-choice-background-checked-hover",
    "data-[indeterminate]:border-transparent data-[indeterminate]:bg-choice-background-checked",
    "data-[invalid]:border-choice-border-invalid aria-[invalid=true]:border-choice-border-invalid",
    "data-[invalid]:data-[checked]:border-transparent aria-[invalid=true]:data-[checked]:border-transparent",
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
    // A 24px touch target around the 16px box.
    "before:absolute before:-inset-1 before:content-['']",
  ],
});

/** The check and the dash. The check mark draws itself in; reduced motion shows it at once. */
export function CheckMark(): ReactElement {
  return (
    <BaseCheckbox.Indicator keepMounted className="flex size-full items-center justify-center">
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5">
        <path
          d="M3.5 8.5l3 3 6-6.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className={cn(
            "[stroke-dasharray:1] [stroke-dashoffset:1] group-data-[checked]/box:[stroke-dashoffset:0]",
            "transition-[stroke-dashoffset] duration-moderate-01 ease-productive-enter reduced-motion:transition-none",
          )}
        />
        <path
          d="M4 8h8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="hidden group-data-[indeterminate]/box:block"
        />
      </svg>
    </BaseCheckbox.Indicator>
  );
}

export interface CheckboxProps extends Omit<BaseCheckbox.Root.Props, "className" | "children"> {
  /** What checking it means, in Title Case: "Send Email Updates". */
  label?: ReactNode;
  /** More detail under the label, in a full sentence. */
  description?: ReactNode;
  className?: string;
}

/**
 * A yes-or-no choice, or one of several in a Checkbox Group. Without a label (such as in a
 * table row) give it an `aria-label`. `indeterminate` shows a dash for "some selected".
 */
export function Checkbox({
  label,
  description,
  required,
  className,
  ...rest
}: CheckboxProps): ReactElement {
  const field = useFieldContext();
  const descriptionId = useId();
  const box = (
    <BaseCheckbox.Root
      {...rest}
      required={required ?? field.required}
      aria-describedby={description ? descriptionId : rest["aria-describedby"]}
      className={checkboxBoxStyles({
        class: label === undefined ? className : "mt-[calc((1lh-1rem)/2)]",
      })}
    >
      <CheckMark />
    </BaseCheckbox.Root>
  );
  if (label === undefined) return box;
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the Base UI checkbox inside is the control.
    <label
      className={cn(
        "group/choice inline-flex w-fit cursor-pointer items-start gap-2 type-body-compact-01 text-choice-label",
        "has-[[data-disabled]]:cursor-not-allowed has-[[data-disabled]]:text-input-text-disabled",
        className,
      )}
    >
      {box}
      <span className="flex flex-col gap-0.5">
        <span>{label}</span>
        {description && (
          <span id={descriptionId} className="type-helper-01 text-choice-description">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

export interface ChoiceOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface CheckboxGroupProps
  extends Omit<BaseCheckboxGroup.Props, "className" | "children" | "allValues"> {
  /** Names the group, in Title Case: "Notify Me About". */
  label: ReactNode;
  /** Help for the whole group, in a full sentence. */
  description?: ReactNode;
  options: readonly ChoiceOption[];
  /** Adds a parent checkbox that checks every option, with a dash when only some are checked. */
  selectAll?: boolean | string;
  /** An error for the group, such as "Choose at least one day." */
  error?: ReactNode;
  /** @default "vertical" */
  orientation?: "vertical" | "horizontal";
  className?: string;
}

/** Several independent choices under one name, with an optional Select All. */
export function CheckboxGroup({
  label,
  description,
  options,
  selectAll = false,
  error,
  orientation = "vertical",
  disabled,
  className,
  ...rest
}: CheckboxGroupProps): ReactElement {
  const descriptionId = useId();
  const errorId = useId();
  const words = useWords("checkboxGroup", checkboxGroupWords);
  const describedBy = [description ? descriptionId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ");
  const allValues = options.filter((option) => !option.disabled).map((option) => option.value);
  return (
    <BaseFieldset.Root
      render={
        <BaseCheckboxGroup
          {...rest}
          allValues={selectAll ? allValues : undefined}
          disabled={disabled}
        />
      }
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
      {selectAll && (
        <Checkbox parent label={typeof selectAll === "string" ? selectAll : words.selectAll} />
      )}
      <div
        className={cn(
          "flex gap-x-6 gap-y-3",
          orientation === "vertical" ? "flex-col" : "flex-row flex-wrap",
          selectAll && "ps-6",
        )}
      >
        {options.map((option) => (
          <Checkbox
            key={option.value}
            value={option.value}
            label={option.label}
            description={option.description}
            disabled={option.disabled}
            aria-invalid={error ? true : undefined}
          />
        ))}
      </div>
      {error ? <ErrorText id={errorId}>{error}</ErrorText> : null}
    </BaseFieldset.Root>
  );
}
