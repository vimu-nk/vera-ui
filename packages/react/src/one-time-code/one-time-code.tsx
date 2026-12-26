import { OTPField } from "@base-ui/react/otp-field";
import { Fragment, type ReactElement, useId } from "react";
import { useFieldContext } from "../field/field";
import { cn, tv } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { oneTimeCodeWords } from "./words";

const otpStyles = tv({
  slots: {
    root: "flex items-center gap-2",
    slot: [
      "rounded-input border border-input-border bg-input-background text-center text-input-text tabular-nums",
      "type-heading-compact-02 caret-interactive",
      "transition-[background-color,border-color,scale] duration-fast-02 ease-productive-standard",
      "hover:border-input-border-hover",
      "outline-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
      "data-[invalid]:border-input-border-invalid",
      "disabled:cursor-not-allowed disabled:bg-input-background-disabled disabled:text-input-text-disabled",
    ],
    separator: "h-0.5 w-2 shrink-0 rounded-full bg-input-border",
  },
  variants: {
    size: {
      md: { slot: "h-control-lg w-9" },
      lg: { slot: "h-12 w-11 type-heading-03" },
    },
  },
  defaultVariants: { size: "md" },
});

export interface OneTimeCodeProps
  extends Omit<OTPField.Root.Props, "className" | "length" | "render"> {
  /** Number of characters. @default 6 */
  length?: number;
  /** Adds a dash after every this many boxes, for example 3 for "123–456". */
  groupSize?: number;
  /** @default "md" */
  size?: "md" | "lg";
  className?: string;
}

/**
 * A verification code split into boxes. Pasting the whole code fills every box, phones offer
 * the code from a text message, and `onValueComplete` fires once all boxes are filled.
 */
export function OneTimeCode({
  length = 6,
  groupSize,
  size,
  required,
  className,
  ...rest
}: OneTimeCodeProps): ReactElement {
  const words = useWords("oneTimeCode", oneTimeCodeWords);
  const field = useFieldContext();
  const nameId = useId();
  const name = rest["aria-label"];
  const styles = otpStyles({ size });
  return (
    <OTPField.Root
      {...rest}
      length={length}
      inputMode={
        rest.inputMode ??
        (rest.validationType === undefined || rest.validationType === "numeric"
          ? "numeric"
          : "text")
      }
      required={required ?? field.required}
      className={styles.root({ class: className })}
    >
      {/* The first box only takes its name from a label, so an aria-label becomes one here. */}
      {name && (
        <span id={nameId} hidden>
          {name}
        </span>
      )}
      {Array.from({ length }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the boxes are fixed positions.
        <Fragment key={index}>
          {groupSize && index > 0 && index % groupSize === 0 && (
            <OTPField.Separator className={styles.separator()} />
          )}
          <OTPField.Input
            aria-label={index === 0 ? undefined : words.character(index + 1, length)}
            aria-labelledby={index === 0 && name ? nameId : undefined}
            className={cn(styles.slot())}
          />
        </Fragment>
      ))}
    </OTPField.Root>
  );
}
