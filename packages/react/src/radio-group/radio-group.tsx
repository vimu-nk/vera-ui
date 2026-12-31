import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { type ReactElement, type ReactNode, useId } from "react";
import type { ChoiceOption } from "../checkbox/checkbox";
import { ErrorText, useFieldContext } from "../field/field";
import { cn, tv } from "../lib/cn";
import { bouncy } from "../lib/motion";

/** The 16px circle shared by Radio Group and the single-choice Choice Tiles. */
export const radioStyles = tv({
  slots: {
    circle: [
      "group/radio relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full",
      "border border-choice-border bg-choice-background",
      "transition-[background-color,border-color] duration-fast-02 ease-productive-standard",
      "hover:border-choice-border-hover",
      "data-[checked]:border-choice-background-checked data-[checked]:bg-choice-background-checked",
      "data-[invalid]:border-choice-border-invalid aria-[invalid=true]:border-choice-border-invalid",
      "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
      "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
      "before:absolute before:-inset-1 before:content-['']",
    ],
    dot: [
      "block size-1.5 rounded-full bg-choice-mark",
      "transition-[scale] data-[starting-style]:scale-0 data-[ending-style]:scale-0 reduced-motion:transition-none",
    ],
  },
});

/** The circle and its dot. The dot springs in with a little bounce. */
export function RadioMark({ className }: { className?: string }): ReactElement {
  return (
    <Radio.Indicator
      className={radioStyles().dot({ class: className })}
      style={{ transitionTimingFunction: bouncy.easing, transitionDuration: `${bouncy.ms}ms` }}
    />
  );
}

export interface RadioGroupProps extends Omit<BaseRadioGroup.Props, "className" | "children"> {
  /** Names the question, in Title Case: "Pay Frequency". */
  label: ReactNode;
  /** Help for the whole group, in a full sentence. */
  description?: ReactNode;
  options: readonly ChoiceOption[];
  /** An error for the group, such as "Choose how often staff are paid." */
  error?: ReactNode;
  /** @default "vertical" */
  orientation?: "vertical" | "horizontal";
  className?: string;
}

/**
 * One choice from a short list that stays visible, such as "Weekly, Every Two Weeks, Monthly".
 * Arrow keys move and choose. Use a Select when there are more than about seven options.
 */
export function RadioGroup({
  label,
  description,
  options,
  error,
  orientation = "vertical",
  required,
  className,
  ...rest
}: RadioGroupProps): ReactElement {
  const field = useFieldContext();
  const descriptionId = useId();
  const errorId = useId();
  const describedBy = [description ? descriptionId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ");
  const styles = radioStyles();
  return (
    <BaseFieldset.Root
      render={<BaseRadioGroup {...rest} required={required ?? field.required} />}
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
      <div
        className={cn(
          "flex gap-x-6 gap-y-3",
          orientation === "vertical" ? "flex-col" : "flex-row flex-wrap",
        )}
      >
        {options.map((option) => (
          <RadioOption
            key={option.value}
            option={option}
            invalid={Boolean(error)}
            styles={styles}
          />
        ))}
      </div>
      {error ? <ErrorText id={errorId}>{error}</ErrorText> : null}
    </BaseFieldset.Root>
  );
}

function RadioOption({
  option,
  invalid,
  styles,
}: {
  option: ChoiceOption;
  invalid: boolean;
  styles: ReturnType<typeof radioStyles>;
}): ReactElement {
  const descriptionId = useId();
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the Base UI radio inside is the control.
    <label
      className={cn(
        "inline-flex w-fit cursor-pointer items-start gap-2 type-body-compact-01 text-choice-label",
        "has-[[data-disabled]]:cursor-not-allowed has-[[data-disabled]]:text-input-text-disabled",
      )}
    >
      <Radio.Root
        value={option.value}
        disabled={option.disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={option.description ? descriptionId : undefined}
        className={styles.circle({ class: "mt-[calc((1lh-1rem)/2)]" })}
      >
        <RadioMark />
      </Radio.Root>
      <span className="flex flex-col gap-0.5">
        <span>{option.label}</span>
        {option.description && (
          <span id={descriptionId} className="type-helper-01 text-choice-description">
            {option.description}
          </span>
        )}
      </span>
    </label>
  );
}
