import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";
import {
  Children,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useId,
} from "react";
import { Button } from "../button/button";
import { useFormat } from "../formatted-value/format-provider";
import {
  FormattedValue,
  type FormatValueOptions,
  formatValue,
} from "../formatted-value/formatted-value";
import { Icon } from "../icon/icon";
import { InfoTip } from "../info-tip/info-tip";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { NavAnchor } from "../lib/nav-link";
import { useWords } from "../lib/use-words";
import { RollingNumber } from "../rolling-number/rolling-number";
import { Skeleton, SkeletonGroup } from "../skeleton/skeleton";
import { Trend, type TrendProps } from "../trend/trend";
import { keyFigureWords } from "./words";

/** True inside a Key Figure Row, which draws the box for all of them. */
const InRow = createContext(false);

export interface KeyFigureProps extends FormatValueOptions {
  /** What the number is, in Title Case: "Open Invoices". */
  label: string;
  /** The number. Zero is a real value; nothing (null) says there is no data yet. */
  value?: number | null;
  /** How it moved, and since when: `{ change: 0.08, comparison: "on last month" }`. */
  trend?: TrendProps;
  /** A few more words when there is no trend, such as "of 240 bays". */
  note?: ReactNode;
  /** A Sparkline, Meter or Target Bar under the number. One of them, not all. */
  children?: ReactNode;
  /** Explains how it is worked out, in an Info Tip. */
  help?: ReactNode;
  /** An icon before the label. */
  icon?: ReactNode;
  /** Where the detail behind the number lives. The whole figure becomes the link. */
  href?: string;
  /** Opens the detail without a page change. */
  onClick?: () => void;
  /** Rolls the digits when the number changes. For totals people watch. */
  live?: boolean;
  /** What to show while the number loads, or when it couldn't. @default "ready" */
  state?: "ready" | "loading" | "error";
  onRetry?: () => void;
  /** Shown when `value` is nothing. @default "No data yet" */
  emptyText?: string;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const VALUE = { sm: "type-metric-01", md: "type-metric-02", lg: "type-metric-03" };
const VALUE_HEIGHT = { sm: 24, md: 32, lg: 48 };

/**
 * One important number with what it takes to judge it: a label, a unit and a comparison. Zero,
 * no data yet and a failed load all look different, so nobody mistakes one for another.
 */
export function KeyFigure({
  label,
  value,
  trend,
  note,
  children,
  help,
  icon,
  href,
  onClick,
  live = false,
  state = "ready",
  onRetry,
  emptyText,
  size = "md",
  className,
  ...format
}: KeyFigureProps): ReactElement {
  const words = useWords("keyFigure", keyFigureWords);
  const inRow = useContext(InRow);
  const labelId = useId();
  const settings = useFormat();
  const missing = value === null || value === undefined || Number.isNaN(value);
  const pressable = state === "ready" && Boolean(href || onClick);
  const cover = cn(
    "text-start outline-none after:absolute after:inset-0 after:content-['']",
    inRow ? "after:rounded-[2px] focus-visible:after:-outline-offset-2" : "after:rounded-figure",
    "focus-visible:after:outline-2 focus-visible:after:outline-focus",
  );
  const name =
    pressable && href ? (
      <NavAnchor href={href} onClick={onClick} className={cover}>
        {label}
      </NavAnchor>
    ) : pressable ? (
      <button type="button" onClick={onClick} className={cn(cover, "cursor-pointer")}>
        {label}
      </button>
    ) : (
      label
    );
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls
    <div
      role="group"
      aria-labelledby={labelId}
      data-state={state}
      className={cn(
        "relative flex min-w-0 flex-col gap-1 bg-figure-background p-4 compact:p-3",
        !inRow && "rounded-figure border border-figure-border",
        pressable && "transition-colors duration-fast-02 hover:bg-figure-background-hover",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-1.5 type-label-01 text-figure-label">
        {icon && <span className="flex shrink-0">{icon}</span>}
        <span id={labelId} className="min-w-0 break-words">
          {name}
        </span>
        {help && (
          <span data-key-figure-more="" className="relative z-1 -my-1 flex">
            <InfoTip label={words.about(label)}>{help}</InfoTip>
          </span>
        )}
      </div>
      {state === "loading" ? (
        <SkeletonGroup label={words.loading(label)} className="flex flex-col gap-2">
          <Skeleton width="55%" height={VALUE_HEIGHT[size] - 4} />
          <Skeleton width="80%" height={14} index={1} />
        </SkeletonGroup>
      ) : state === "error" ? (
        <div role="alert" className="flex flex-col items-start gap-1.5">
          <span
            style={{ minHeight: VALUE_HEIGHT[size] }}
            className="flex items-center gap-1.5 type-body-compact-01"
          >
            <Icon icon={WarningCircle} size="sm" weight="fill" className="text-figure-error" />
            {words.failed}
          </span>
          {onRetry && (
            <Button
              variant="secondary"
              size="sm"
              startIcon={<Icon icon={ArrowClockwise} />}
              aria-label={words.tryAgainFor(label)}
              onClick={onRetry}
            >
              {words.tryAgain}
            </Button>
          )}
        </div>
      ) : (
        <>
          {missing ? (
            <span
              style={{ minHeight: VALUE_HEIGHT[size] }}
              className="flex items-center type-body-compact-01 text-figure-empty"
            >
              {emptyText ?? words.noData}
            </span>
          ) : live ? (
            <RollingNumber
              {...format}
              value={value}
              className={cn(VALUE[size], "text-figure-value")}
            />
          ) : (
            <span
              {...hint(
                format.compact
                  ? formatValue(value, { ...format, compact: false }, settings)
                  : undefined,
              )}
              className="min-w-0"
            >
              <FormattedValue
                {...format}
                value={value}
                interactive={false}
                className={cn(VALUE[size], "text-figure-value")}
              />
            </span>
          )}
          {!missing && trend && <Trend {...trend} />}
          {note && <span className="type-helper-01 text-figure-note">{note}</span>}
          {!missing && children && <div className="mt-auto pt-2">{children}</div>}
        </>
      )}
    </div>
  );
}

export interface KeyFigureRowProps {
  /** What they are about, for screen readers: "This Month at a Glance". */
  label: string;
  /** Two to six Key Figures. More than that and none of them is key. */
  children: ReactNode;
  className?: string;
}

const COLUMNS: Record<number, string> = {
  1: "",
  2: "@md:grid-cols-2",
  3: "@md:grid-cols-3",
  4: "@md:grid-cols-2 @3xl:grid-cols-4",
  5: "@md:grid-cols-2 @3xl:grid-cols-5",
  6: "@md:grid-cols-3 @5xl:grid-cols-6",
};

/**
 * Key Figures side by side in one box, split by lines. It follows the room it has, not the size
 * of the screen: two columns when narrow, one on a small phone.
 */
export function KeyFigureRow({ label, children, className }: KeyFigureRowProps): ReactElement {
  const count = Children.toArray(children).length;
  return (
    <InRow.Provider value={true}>
      <section aria-label={label} className={cn("@container min-w-0", className)}>
        <div
          className={cn(
            // One pixel of the box behind shows between the figures, whatever way they wrap.
            "grid gap-px overflow-clip rounded-figure border border-figure-border bg-figure-divider",
            "@2xs:grid-cols-2",
            COLUMNS[Math.min(count, 6)],
            count % 2 === 1 && count !== 3 && "@2xs:@max-3xl:[&>*:last-child]:col-span-2",
            count === 3 && "@2xs:@max-md:[&>*:last-child]:col-span-2",
          )}
        >
          {children}
        </div>
      </section>
    </InRow.Provider>
  );
}
