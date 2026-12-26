import {
  ArrowClockwise,
  CloudArrowUp,
  CloudCheck,
  CloudSlash,
  Warning,
  WarningCircle,
} from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { Spinner } from "../lib/spinner";
import { formatAgo, formatExact, useNow } from "../lib/time";
import { useWords } from "../lib/use-words";
import { freshnessWords, syncStatusWords } from "./words";

export interface FreshnessProps {
  /** When the data last arrived. */
  updatedAt: Date | number | null;
  /** True while live data streams in. Shows Live with a breathing dot. */
  live?: boolean;
  /** After this many milliseconds without new data it shows Out of Date. @default 300000 (5 min) */
  staleAfter?: number;
  /** Shows a Refresh button. */
  onRefresh?: () => void;
  /** Spins the Refresh button while new data loads. */
  refreshing?: boolean;
  /** @default the FormatProvider's, else the page's */
  locale?: string;
  /** For tests and previews: the time to measure from. */
  now?: number;
  className?: string;
}

/**
 * How current the data is: Live, Updated 2 min ago, or Out of Date. Old numbers mislead, so
 * dashboards showing money, stock, people or vehicles should say how old they are. A live
 * stream that stops sending also turns Out of Date.
 */
export function Freshness({
  updatedAt,
  live = false,
  staleAfter = 300_000,
  onRefresh,
  refreshing = false,
  locale,
  now: fixedNow,
  className,
}: FreshnessProps): ReactElement {
  const words = useWords("freshness", freshnessWords);
  const ticking = useNow();
  const now = fixedNow ?? ticking;
  const age = updatedAt === null ? Number.POSITIVE_INFINITY : now - Number(updatedAt);
  const stale = age > staleAfter;
  const settings = useFormat();
  const language = locale ?? settings.locale;
  const ago = updatedAt === null ? null : formatAgo(updatedAt, now, language, settings.timeZone);
  const exact =
    updatedAt === null ? undefined : formatExact(updatedAt, language, settings.timeZone);

  let content: ReactNode;
  if (live && !stale) {
    content = (
      <>
        <span
          className="relative inline-flex size-4 items-center justify-center"
          aria-hidden="true"
        >
          <span className="size-2 rounded-full bg-freshness-live text-freshness-live animate-live reduced-motion:animate-none" />
        </span>
        <span className="font-medium text-text-primary">{words.live}</span>
        {ago && <span className="sr-only">{words.liveUpdated(ago)}</span>}
      </>
    );
  } else if (stale) {
    content = (
      <>
        <Icon icon={Warning} size="sm" weight="fill" className="text-freshness-stale-icon" />
        <span className="font-medium text-freshness-stale">{words.outOfDate}</span>
        <span>· {ago ? words.updated(ago) : words.neverUpdated}</span>
      </>
    );
  } else {
    content = <span>{words.updated(ago ?? "")}</span>;
  }

  return (
    <span
      data-state={live && !stale ? "live" : stale ? "stale" : "fresh"}
      {...hint(exact)}
      className={cn(
        "inline-flex items-center gap-1.5 type-body-compact-01 text-freshness-text whitespace-nowrap",
        className,
      )}
    >
      <span role="status" className="inline-flex items-center gap-1.5">
        {content}
      </span>
      {onRefresh && (
        <IconButton
          icon={ArrowClockwise}
          label={refreshing ? words.refreshing : words.refresh}
          size="sm"
          onClick={onRefresh}
          disabled={refreshing}
          className={cn("-my-1", refreshing && "[&_svg]:animate-spin")}
        />
      )}
    </span>
  );
}

export type SyncState = "saving" | "synced" | "waiting" | "offline" | "error";

export interface SyncStatusProps {
  /** What is happening to the changes. */
  state: SyncState;
  /** Changes not yet sent. */
  pending?: number;
  /** Shows Retry when state is error. */
  onRetry?: () => void;
  className?: string;
}

/**
 * The other direction from Freshness: whether your own changes have reached the server.
 * Saving, All Changes Saved, 3 Changes Waiting, Offline, or Couldn't Sync with Retry.
 */
export function SyncStatus({
  state,
  pending = 0,
  onRetry,
  className,
}: SyncStatusProps): ReactElement {
  const words = useWords("syncStatus", syncStatusWords);
  const look: Record<SyncState, [ReactNode, string, string?]> = {
    saving: [<Spinner key="s" className="size-icon-sm text-loading-spinner" />, words.saving],
    synced: [
      <Icon key="i" icon={CloudCheck} size="sm" className="text-status-success-icon" />,
      words.synced,
    ],
    waiting: [
      <Icon key="i" icon={CloudArrowUp} size="sm" className="text-freshness-waiting" />,
      words.waiting(pending),
    ],
    offline: [
      <Icon key="i" icon={CloudSlash} size="sm" className="text-freshness-offline" />,
      words.offline(pending),
    ],
    error: [
      <Icon
        key="i"
        icon={WarningCircle}
        size="sm"
        weight="fill"
        className="text-status-danger-icon"
      />,
      words.error,
      "text-freshness-offline",
    ],
  };
  const [icon, text, color] = look[state];
  return (
    <span
      data-state={state}
      className={cn(
        "inline-flex items-center gap-1.5 type-body-compact-01 text-freshness-text whitespace-nowrap",
        color,
        className,
      )}
    >
      <span role="status" className="inline-flex items-center gap-1.5">
        <span key={state} className="inline-flex animate-pop reduced-motion:animate-none">
          {icon}
        </span>
        {text}
      </span>
      {state === "error" && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer font-medium text-link-primary underline-offset-2 hover:underline"
        >
          {words.retry}
        </button>
      )}
    </span>
  );
}
