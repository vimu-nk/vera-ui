import { Button as BaseButton } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import { type ReactElement, type ReactNode, useContext } from "react";
import { tv, type VariantProps } from "../lib/cn";
import { useCount } from "../lib/count";
import { isAppHref, LinkContext } from "../lib/nav-link";
import { Spinner } from "../lib/spinner";

export const buttonStyles = tv({
  base: [
    "relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center",
    "whitespace-nowrap rounded-button border border-transparent type-body-compact-01 font-medium",
    "transition-[background-color,border-color,color,scale] duration-fast-02 ease-productive-standard",
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    // Press feedback: a slight scale-down that reduced motion turns off.
    "active:scale-[0.98] reduced-motion:active:scale-100",
    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[disabled]:active:scale-100",
    // Links styled as buttons keep the button look.
    "no-underline",
  ],
  variants: {
    variant: {
      primary: [
        "bg-button-primary-background text-button-primary-text",
        "hover:bg-button-primary-background-hover active:bg-button-primary-background-active",
        "data-[disabled]:hover:bg-button-primary-background",
      ],
      secondary: [
        "border-button-secondary-border bg-button-secondary-background text-button-secondary-text",
        "hover:bg-button-secondary-background-hover active:bg-button-secondary-background-active",
        "data-[disabled]:hover:bg-button-secondary-background",
      ],
      subtle: [
        "bg-button-subtle-background text-button-subtle-text",
        "hover:bg-button-subtle-background-hover active:bg-button-subtle-background-active",
        "data-[disabled]:hover:bg-button-subtle-background",
      ],
      ghost: [
        "text-button-ghost-text [&_svg]:text-button-ghost-icon",
        "hover:bg-button-ghost-background-hover active:bg-button-ghost-background-active",
        "data-[disabled]:hover:bg-transparent",
      ],
      danger: [
        "bg-button-danger-background text-button-danger-text",
        "hover:bg-button-danger-background-hover active:bg-button-danger-background-active",
        "data-[disabled]:hover:bg-button-danger-background",
      ],
      // Red without a filled background, for a bin in every table row.
      "danger-quiet": [
        "text-button-danger-quiet-text [&_svg]:text-current",
        "hover:bg-button-danger-quiet-background-hover active:bg-button-danger-quiet-background-active",
        "data-[disabled]:hover:bg-transparent",
      ],
    },
    size: {
      sm: "h-control-sm gap-1.5 px-2 [&_svg]:size-icon-sm",
      md: "h-control-md gap-2 px-3 [&_svg]:size-icon-sm",
      lg: "h-control-lg gap-2 px-4 [&_svg]:size-icon-md",
      xl: "h-control-xl gap-2 px-5 type-body-compact-02 font-medium [&_svg]:size-icon-md",
    },
    iconOnly: { true: "px-0" },
    fullWidth: { true: "w-full" },
  },
  compoundVariants: [
    { iconOnly: true, size: "sm", class: "w-control-sm" },
    { iconOnly: true, size: "md", class: "w-control-md" },
    { iconOnly: true, size: "lg", class: "w-control-lg" },
    { iconOnly: true, size: "xl", class: "w-control-xl" },
  ],
  defaultVariants: { variant: "primary", size: "md" },
});

export type ButtonStyleProps = VariantProps<typeof buttonStyles>;

export interface ButtonProps extends Omit<BaseButton.Props, "className">, ButtonStyleProps {
  className?: string;
  /**
   * How much it stands out. One "primary" per screen or panel; "secondary" and "subtle" for the
   * rest; "ghost" in toolbars and tables; "danger" and "danger-quiet" for what can't be undone.
   * @default "primary"
   */
  variant?: ButtonStyleProps["variant"];
  /**
   * Its height: "sm" is 28 pixels, "md" 32, "lg" 40 and "xl" 48. Use the larger two where people
   * tap with a thumb. @default "md"
   */
  size?: ButtonStyleProps["size"];
  /** Makes it as wide as the space it is in, for phones and narrow panels. */
  fullWidth?: ButtonStyleProps["fullWidth"];
  /** Makes it square, for an icon alone. IconButton does this and adds the tooltip too. */
  iconOnly?: ButtonStyleProps["iconOnly"];
  /** Shows a spinner, sets `aria-busy` and blocks clicks while an action runs. */
  loading?: boolean;
  /** Icon before the label, for example `<Icon icon={Plus} />`. */
  startIcon?: ReactNode;
  /** Icon after the label. */
  endIcon?: ReactNode;
  /**
   * Makes it a link that looks like a button: it renders an `<a>` and goes to this address.
   * Inside a LinkProvider it goes through your router.
   */
  href?: string;
  /** Link target, for example "_blank". Only with `href`. */
  target?: string;
  /** Link relation. Only with `href`; "_blank" links get "noopener noreferrer" by default. */
  rel?: string;
  /** A number after the label, such as items waiting. Numbers over `countMax` show as "99+". */
  count?: number;
  /** The highest number shown in full. @default 99 */
  countMax?: number;
}

/**
 * Triggers an action, or with `href` goes somewhere while looking like a button.
 * Built on Base UI's Button for keyboard and focus behavior. Icon-only buttons need an
 * `aria-label`; prefer IconButton, which also shows it as a tooltip.
 */
export function Button({
  variant,
  size,
  iconOnly,
  fullWidth,
  loading = false,
  disabled,
  startIcon,
  endIcon,
  className,
  children,
  href,
  target,
  rel,
  count,
  countMax = 99,
  focusableWhenDisabled,
  ...rest
}: ButtonProps): ReactElement {
  const classes = buttonStyles({ variant, size, iconOnly, fullWidth, class: className });
  const inside = (
    <>
      {loading ? <Spinner /> : startIcon}
      {children}
      {count !== undefined && <Count value={count} max={countMax} variant={variant} />}
      {!loading && endIcon}
    </>
  );
  if (href !== undefined) {
    return (
      <ButtonLink
        {...rest}
        href={href}
        target={target}
        rel={rel}
        disabled={disabled || loading}
        className={classes}
      >
        {inside}
      </ButtonLink>
    );
  }
  return (
    <BaseButton
      {...rest}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled || loading}
      aria-busy={loading || undefined}
      className={classes}
    >
      {inside}
    </BaseButton>
  );
}

type ButtonLinkProps = Omit<BaseButton.Props, "className" | "render"> & {
  render?: BaseButton.Props["render"];
  href: string;
  target?: string;
  rel?: string;
  className: string;
};

/** The `href` form of Button: a real link, so middle-click and "open in new tab" work. */
function ButtonLink({
  render,
  href,
  target,
  rel,
  disabled,
  className,
  focusableWhenDisabled: _focusable,
  nativeButton: _native,
  ...rest
}: ButtonLinkProps): ReactElement {
  const Router = useContext(LinkContext);
  const routed = Router && !disabled && target !== "_blank" && isAppHref(href);
  return useRender({
    defaultTagName: "a",
    render: (render as useRender.RenderProp) ?? (routed ? <Router /> : undefined),
    props: {
      ...(rest as Record<string, unknown>),
      className,
      // A disabled link has no address, so it cannot be followed or opened in a new tab.
      href: disabled ? undefined : href,
      target,
      rel: rel ?? (target === "_blank" ? "noopener noreferrer" : undefined),
      "aria-disabled": disabled || undefined,
      "data-disabled": disabled ? "" : undefined,
    },
  });
}

const countStyles = tv({
  base: "inline-flex h-4 min-w-4 items-center justify-center rounded-indicator px-1 text-[0.6875rem] leading-none font-semibold tabular-nums",
  variants: {
    onColor: {
      true: "bg-button-count-background-on-color/25 text-button-count-text-on-color",
      false: "bg-button-count-background text-button-count-text",
    },
  },
});

function Count({
  value,
  max,
  variant,
}: {
  value: number;
  max: number;
  variant: ButtonStyleProps["variant"];
}): ReactElement {
  const write = useCount();
  const onColor = variant === undefined || variant === "primary" || variant === "danger";
  return (
    <span className={countStyles({ onColor })}>
      {value > max ? `${write(max)}+` : write(value)}
    </span>
  );
}
