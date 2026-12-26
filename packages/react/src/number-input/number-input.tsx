import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { Minus, Plus } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { useFieldContext } from "../field/field";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useInputFormat } from "../lib/input-format";
import { type InputSize, inputActionStyles, inputBoxStyles, inputWidth } from "../lib/input-styles";
import { useWords } from "../lib/use-words";
import { numberInputWords } from "./words";

export interface NumberInputProps
  extends Omit<BaseNumberField.Root.Props, "className" | "render" | "prefix"> {
  /** 24, 32 or 40px tall. @default "md" */
  size?: InputSize;
  /**
   * A unit the browser knows, shown in the field and read out with the value: "kilogram",
   * "kilometer-per-hour", "celsius", "percent", "liter". Switch it for imperial users.
   */
  unit?: string;
  /** How to show the unit. @default "short" */
  unitDisplay?: "short" | "long" | "narrow";
  /** Text before the value, such as a currency code. Prefer `format` for currencies. */
  prefix?: ReactNode;
  /** Text after the value when `unit` does not fit. Put the unit in the label too. */
  suffix?: ReactNode;
  /** Shows minus and plus buttons. Arrow keys step either way. @default true */
  steppers?: boolean;
  /** @default "Decrease" */
  decrementLabel?: string;
  /** @default "Increase" */
  incrementLabel?: string;
  placeholder?: string;
  /**
   * The longest number expected, in characters with its unit, such as 8 for "1,250 kg". The
   * field fits it, so units and the suffix sit next to the number. @default fills the container
   */
  width?: number;
  className?: string;
}

/**
 * A number with optional unit, limits and step buttons. Formats as you leave the field (for
 * example "1,250 kg"), and keeps the raw number in the value. Up and Down step by `step`,
 * Shift steps by `largeStep`.
 */
export function NumberInput({
  size = "md",
  unit,
  unitDisplay = "short",
  format,
  prefix,
  suffix,
  steppers = true,
  decrementLabel,
  incrementLabel,
  placeholder,
  required,
  width,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...rest
}: NumberInputProps): ReactElement {
  const words = useWords("numberInput", numberInputWords);
  const field = useFieldContext();
  const styles = inputBoxStyles({ size });
  const written = useInputFormat(unit ? { style: "unit", unit, unitDisplay, ...format } : format);
  const action = cn(
    inputActionStyles({ size }),
    "rounded-none h-full w-auto aspect-square before:inset-0",
  );

  return (
    <BaseNumberField.Root
      locale={written.locale}
      {...rest}
      format={written.format}
      required={required ?? field.required}
      className={cn(width ? "w-fit max-w-full" : "w-full", className)}
    >
      <BaseNumberField.Group className={cn(styles.box(), steppers && "pe-0", "overflow-hidden")}>
        {prefix && <span className={styles.affix({ class: "-me-1" })}>{prefix}</span>}
        <BaseNumberField.Input
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-roledescription={words.kind}
          style={inputWidth(width).style}
          className={cn(styles.input(), inputWidth(width).input, "tabular-nums")}
        />
        {suffix && <span className={styles.affix({ class: "-ms-1" })}>{suffix}</span>}
        {steppers && (
          <span className="flex h-full shrink-0 items-stretch border-s border-input-divider">
            <BaseNumberField.Decrement
              data-step=""
              aria-label={decrementLabel ?? words.decrease}
              className={action}
            >
              <Icon icon={Minus} weight="bold" />
            </BaseNumberField.Decrement>
            <span aria-hidden="true" className="my-1.5 w-px bg-input-divider" />
            <BaseNumberField.Increment
              data-step=""
              aria-label={incrementLabel ?? words.increase}
              className={action}
            >
              <Icon icon={Plus} weight="bold" />
            </BaseNumberField.Increment>
          </span>
        )}
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}
