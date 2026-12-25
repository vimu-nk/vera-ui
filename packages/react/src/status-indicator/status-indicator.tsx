import {
  CheckCircle,
  Circle,
  Clock,
  Info,
  Lightbulb,
  MinusCircle,
  Warning,
  XCircle,
} from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useState } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { Spinner } from "../lib/spinner";

export type Status =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "discovery"
  | "pending"
  | "in-progress"
  | "stopped";

const ICONS: Record<Exclude<Status, "in-progress">, [IconComponent, string]> = {
  success: [CheckCircle, "text-status-success-icon"],
  warning: [Warning, "text-status-warning-icon"],
  danger: [XCircle, "text-status-danger-icon"],
  info: [Info, "text-status-info-icon"],
  neutral: [Circle, "text-status-neutral-icon"],
  discovery: [Lightbulb, "text-status-discovery-icon"],
  pending: [Clock, "text-status-pending-icon"],
  stopped: [MinusCircle, "text-status-pending-icon"],
};

export interface StatusIndicatorProps {
  /** Which state the thing is in. Picks the icon and its color. */
  status: Status;
  /** The state in words, in Title Case: Running, Awaiting Approval, Failed. */
  children: ReactNode;
  /** A breathing ring around the icon, for states that are live right now. */
  pulse?: boolean;
  /** When the status changes on live data, flash once so the change is seen. @default true */
  flashOnChange?: boolean;
  className?: string;
}

/**
 * The state of a thing as an icon plus words, for tables, cards and headers. Color is never
 * the only signal: every status has its own icon. In Progress shows a spinner.
 */
export function StatusIndicator({
  status,
  children,
  pulse = false,
  flashOnChange = true,
  className,
}: StatusIndicatorProps): ReactElement {
  // Only a new status flashes, never the first one, however often the parts around it are drawn.
  const [seen, setSeen] = useState({ status, changed: false });
  if (seen.status !== status) setSeen({ status, changed: true });
  const changed = seen.changed && flashOnChange;
  const icon =
    status === "in-progress" ? (
      <Spinner className="size-icon-sm text-loading-spinner" />
    ) : (
      <Icon icon={ICONS[status][0]} size="sm" weight="fill" className={ICONS[status][1]} />
    );
  return (
    <span
      // A new key on each change replays the flash and the icon pop.
      key={status}
      data-status={status}
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-tag align-middle",
        "type-body-compact-01 text-status-neutral-text whitespace-nowrap",
        changed && "animate-flash reduced-motion:animate-none",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex shrink-0 rounded-full",
          status !== "in-progress" && ICONS[status][1],
          pulse && "animate-live reduced-motion:animate-none",
          changed && "[&>svg]:animate-pop reduced-motion:[&>svg]:animate-none",
        )}
      >
        {icon}
      </span>
      <span className="truncate">{children}</span>
    </span>
  );
}
