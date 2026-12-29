import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn, tv, type VariantProps } from "../lib/cn";
import { hint } from "../lib/hint";
import type { Tone } from "../lib/tones";

export const lozengeStyles = tv({
  base: [
    "inline-flex h-5 w-fit max-w-full shrink-0 items-center gap-1 rounded-lozenge px-1.5",
    "type-label-01 font-medium whitespace-nowrap align-middle [&_svg]:shrink-0",
  ],
  variants: {
    tone: {
      neutral: "",
      info: "",
      success: "",
      warning: "",
      danger: "",
      discovery: "",
    } satisfies Record<Tone, string>,
    appearance: { subtle: "", bold: "", outline: "border bg-transparent" },
    size: { sm: "h-4 px-1 type-legal-01 font-medium", md: "" },
  },
  compoundVariants: [
    ...(
      [
        [
          "neutral",
          "bg-lozenge-neutral-background text-lozenge-neutral-text",
          "bg-lozenge-neutral-bold-background text-lozenge-neutral-bold-text",
          "border-lozenge-neutral-border text-lozenge-neutral-text",
        ],
        [
          "info",
          "bg-lozenge-info-background text-lozenge-info-text",
          "bg-lozenge-info-bold-background text-lozenge-info-bold-text",
          "border-lozenge-info-border text-lozenge-info-text",
        ],
        [
          "success",
          "bg-lozenge-success-background text-lozenge-success-text",
          "bg-lozenge-success-bold-background text-lozenge-success-bold-text",
          "border-lozenge-success-border text-lozenge-success-text",
        ],
        [
          "warning",
          "bg-lozenge-warning-background text-lozenge-warning-text",
          "bg-lozenge-warning-bold-background text-lozenge-warning-bold-text",
          "border-lozenge-warning-border text-lozenge-warning-text",
        ],
        [
          "danger",
          "bg-lozenge-danger-background text-lozenge-danger-text",
          "bg-lozenge-danger-bold-background text-lozenge-danger-bold-text",
          "border-lozenge-danger-border text-lozenge-danger-text",
        ],
        [
          "discovery",
          "bg-lozenge-discovery-background text-lozenge-discovery-text",
          "bg-lozenge-discovery-bold-background text-lozenge-discovery-bold-text",
          "border-lozenge-discovery-border text-lozenge-discovery-text",
        ],
      ] as const
    ).flatMap(([tone, subtle, bold, outline]) => [
      { tone, appearance: "subtle" as const, class: subtle },
      { tone, appearance: "bold" as const, class: bold },
      { tone, appearance: "outline" as const, class: outline },
    ]),
  ],
  defaultVariants: { tone: "neutral", appearance: "subtle", size: "md" },
});

export interface LozengeProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "children">,
    VariantProps<typeof lozengeStyles> {
  /** A short status in Title Case: Approved, Overdue, On Leave. One to three words. */
  children: ReactNode;
  /** An optional icon before the text. */
  icon?: IconComponent;
  /** Cuts long text with an ellipsis at this width; the full text shows as a native tooltip. */
  maxWidth?: number | string;
}

/**
 * A short status label, such as Approved, Overdue or On Leave. Subtle by default; bold for
 * the one status a person must notice; outline for quiet lists. Text is never ALL CAPS.
 */
export function Lozenge({
  tone,
  appearance,
  size,
  icon,
  maxWidth,
  className,
  children,
  style,
  ...rest
}: LozengeProps): ReactElement {
  const text = typeof children === "string" ? children : undefined;
  return (
    <span
      {...rest}
      className={cn(lozengeStyles({ tone, appearance, size }), className)}
      style={maxWidth === undefined ? style : { ...style, maxWidth }}
      {...hint(maxWidth !== undefined ? text : undefined, { whenCut: true })}
    >
      {icon && <Icon icon={icon} size={12} weight="bold" />}
      <span className="truncate">{children}</span>
    </span>
  );
}
