import {
  Anchor,
  Check,
  CheckCircle,
  Prohibit,
  Warning,
  WarningOctagon,
} from "@phosphor-icons/react";
import { Icon, type IconComponent } from "@vera-ui/react";
import { cn } from "@vera-ui/react/kit";
import type { CSSProperties, ReactElement } from "react";
import type { CallState, CallTone } from "./calls";

/** One port on the line of a voyage: done, here, next, later or skipped. */
export function CallNode({
  state,
  className,
}: {
  state: CallState;
  className?: string;
}): ReactElement {
  return (
    <span
      className={cn(
        "z-1 flex size-6 shrink-0 items-center justify-center rounded-full border-2",
        state === "done" && "border-interactive bg-interactive text-text-on-color",
        state === "here" && "size-7 border-interactive text-interactive",
        state === "next" && "border-interactive",
        state === "later" && "border-plot-axis",
        state === "skipped" && "border-dashed border-plot-axis text-plot-note",
        className,
      )}
    >
      {state === "done" && <Icon icon={Check} size={12} weight="bold" />}
      {state === "here" && <Icon icon={Anchor} size={16} weight="bold" />}
      {state === "next" && <span className="size-2 rounded-full bg-interactive" />}
    </span>
  );
}

const LOOKS: Record<CallTone | "skipped", [IconComponent, string]> = {
  good: [CheckCircle, "text-meter-text-success"],
  warn: [Warning, "text-meter-text-warning"],
  bad: [WarningOctagon, "text-meter-text-danger"],
  skipped: [Prohibit, "text-plot-note"],
};

/** "6 h Late", with its icon and color. */
export function CallChip({
  tone,
  children,
}: {
  tone: CallTone | "skipped";
  children: string;
}): ReactElement {
  const [icon, color] = LOOKS[tone];
  return (
    <span className={cn("inline-flex items-center gap-1 type-label-01 font-semibold", color)}>
      <Icon icon={icon} size={14} weight="fill" className="shrink-0" />
      <span className="whitespace-nowrap">{children}</span>
    </span>
  );
}

/** The vessel, small and from above, pointing the way she sails. */
export function VesselMark({
  down,
  className,
  style,
}: {
  /** Her line runs down instead of across. */
  down?: boolean;
  /** The color of her edge, such as `stroke-schedule-background`. */
  className: string;
  style?: CSSProperties;
}): ReactElement {
  return (
    <svg
      viewBox="0 0 30 14"
      width={30}
      height={14}
      style={style}
      aria-hidden="true"
      className={cn(
        "absolute z-2 -translate-x-1/2 -translate-y-1/2",
        down ? "left-1/2 rotate-90" : "top-1/2",
        className,
      )}
    >
      <path
        d="M2.5 1.5H20Q26 2.5 29 7Q26 11.5 20 12.5H2.5Q1 12.5 1 11V3Q1 1.5 2.5 1.5Z"
        strokeWidth={1.5}
        className="fill-drawing-pin-background"
      />
      <path d="M8 4.5V9.5M12 4.5V9.5M16 4.5V9.5M20 4.5V9.5" strokeWidth={2} />
    </svg>
  );
}
