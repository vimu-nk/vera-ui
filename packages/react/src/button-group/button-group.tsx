import type { HTMLAttributes, ReactElement } from "react";
import { tv, type VariantProps } from "../lib/cn";

export const buttonGroupStyles = tv({
  base: "inline-flex items-center",
  variants: {
    attached: {
      // Joined: shared borders, square inner corners, the focused button drawn on top.
      true: [
        "isolate",
        "[&>*:not(:first-child)]:-ms-px [&>*:not(:first-child)]:rounded-s-none",
        "[&>*:not(:last-child)]:rounded-e-none [&>*:focus-visible]:z-10 [&>*:hover]:z-[1]",
      ],
      false: "flex-wrap gap-2",
    },
    fullWidth: { true: "flex w-full [&>*]:flex-1" },
  },
  defaultVariants: { attached: false },
});

export interface ButtonGroupProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof buttonGroupStyles> {
  /** Joins the buttons into one control with shared borders. @default false */
  attached?: boolean;
  /** Shares the whole width between the buttons. */
  fullWidth?: boolean;
  /** Names the group for screen readers, for example "Invoice Actions". */
  "aria-label"?: string;
}

/**
 * Lines up related buttons. `attached` joins them into one control, for a short set of
 * equal actions such as Day, Week and Month views. For one choice out of several, use
 * SegmentedControl instead.
 */
export function ButtonGroup({
  attached,
  fullWidth,
  className,
  ...rest
}: ButtonGroupProps): ReactElement {
  return (
    // A fieldset would bring form semantics and default styles; a group of buttons is a group.
    // biome-ignore lint/a11y/useSemanticElements: role="group" is the right pattern here.
    <div
      role="group"
      {...rest}
      className={buttonGroupStyles({ attached, fullWidth, class: className })}
    />
  );
}
