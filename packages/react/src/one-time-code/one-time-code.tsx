import { OTPField } from "@base-ui/react/otp-field";
import { Fragment, type KeyboardEvent, type ReactElement, useEffect, useId, useRef } from "react";
import { useFieldContext } from "../field/field";
import { InlineMessage, type InlineMessageState } from "../inline-message/inline-message";
import { cn, tv } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { oneTimeCodeWords } from "./words";

const otpStyles = tv({
  slots: {
    root: "flex items-center gap-2",
    slot: [
      "min-w-0 rounded-input border border-input-border bg-input-background text-center text-input-text tabular-nums",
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

export type OneTimeCodeStatus = "idle" | "checking" | "accepted" | "wrong";

const LINE: Record<Exclude<OneTimeCodeStatus, "idle">, InlineMessageState> = {
  checking: "saving",
  accepted: "saved",
  wrong: "error",
};

export interface OneTimeCodeProps
  extends Omit<OTPField.Root.Props, "className" | "length" | "render" | "autoFocus"> {
  /** Number of characters. @default 6 */
  length?: number;
  /** Adds a dash after every this many boxes, for example 3 for "123–456". */
  groupSize?: number;
  /** @default "md" */
  size?: "md" | "lg";
  /**
   * Where the check stands. A line under the boxes says it with an icon and words, and screen
   * readers hear it. While it is checked and once it is accepted, the code can't be changed. Go
   * back to `idle` when people type again. Leave it out if your own words are nearby.
   */
  status?: OneTimeCodeStatus;
  /** Starts in the first box, for a step that is only about the code. */
  autoFocus?: boolean;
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
  status,
  autoFocus,
  readOnly,
  className,
  ...rest
}: OneTimeCodeProps): ReactElement {
  const words = useWords("oneTimeCode", oneTimeCodeWords);
  const field = useFieldContext();
  const nameId = useId();
  const name = rest["aria-label"];
  const styles = otpStyles({ size });
  const root = useRef<HTMLDivElement>(null);
  // After a wrong code people start over: back to the first box, and their next key empties all.
  // Typed over box by box, a full code would never count as complete again.
  const startOver = useRef(false);
  useEffect(() => {
    const box = root.current?.querySelector<HTMLInputElement>("input:not([aria-hidden])");
    startOver.current =
      status === "wrong" && Boolean(root.current?.contains(document.activeElement));
    if (!startOver.current) return;
    box?.focus();
    box?.select();
  }, [status]);
  const empty = (event: KeyboardEvent<HTMLInputElement> & { preventBaseUIHandler: () => void }) => {
    const { key, ctrlKey, metaKey, altKey } = event;
    // Keyboards on Android don't say which key it was.
    const types = (key.length === 1 || key === "Unidentified") && !ctrlKey && !metaKey && !altKey;
    if (!startOver.current || !types) return;
    startOver.current = false;
    event.preventBaseUIHandler();
    // The field's own shortcut to empty it, so the app hears of it the usual way.
    event.currentTarget.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Backspace", ctrlKey: true, bubbles: true }),
    );
  };
  const wrong = status === "wrong" ? { "aria-invalid": true, "data-invalid": "" } : undefined;
  const boxes = (
    <OTPField.Root
      {...rest}
      length={length}
      // Read-only and not disabled, so the focus stays where it is.
      readOnly={readOnly || status === "checking" || status === "accepted"}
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
            autoFocus={autoFocus && index === 0}
            onKeyDown={empty}
            {...wrong}
            className={cn(styles.slot())}
          />
        </Fragment>
      ))}
    </OTPField.Root>
  );
  return (
    <div ref={root} className="flex min-w-0 flex-col gap-1.5">
      {boxes}
      {/* The line keeps its room, so nothing below moves when it speaks. */}
      {status && (
        <div className="min-h-5">
          {status !== "idle" && (
            <InlineMessage state={LINE[status]} fadeAfter={0}>
              {words[status]}
            </InlineMessage>
          )}
        </div>
      )}
    </div>
  );
}
