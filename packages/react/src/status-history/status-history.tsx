import { type KeyboardEvent, type ReactElement, type ReactNode, useState } from "react";
import { cn } from "../lib/cn";
import { useWidth } from "../lib/use-width";

export type HistoryTone = "success" | "warning" | "danger" | "neutral";

export interface HistoryEntry {
  /** When or which: "December 12", "Run 48". */
  label: string;
  tone: HistoryTone;
  /** What happened, in a few words: "On time", "Late by 2 hours". */
  text: string;
}

export interface StatusHistoryProps {
  /** What the blocks follow, in Title Case: "Payroll Runs". */
  label: string;
  /** Oldest first. When there is no room for all, the latest stay. */
  entries: readonly HistoryEntry[];
  /** The verdict over the whole period: "98.9% on time". */
  summary?: ReactNode;
  /** Hides the label and the summary above the blocks. */
  hideLabel?: boolean;
  className?: string;
}

// Height as well as color: the shorter the block, the worse it went.
const BLOCKS: Record<HistoryTone, string> = {
  success: "h-full bg-history-success",
  warning: "h-2/3 bg-history-warning",
  danger: "h-1/3 bg-history-danger",
  neutral: "h-full border border-history-neutral/60",
};
const STEP = 8;

/**
 * A row of blocks, one for each day or run, so a bad patch stands out at a glance. Pointing at a
 * block, or moving along with the arrow keys, says what happened in the line underneath.
 */
export function StatusHistory({
  label,
  entries,
  summary,
  hideLabel = false,
  className,
}: StatusHistoryProps): ReactElement {
  const [box, width] = useWidth<HTMLDivElement>();
  const room = width ? Math.max(1, Math.floor((width + 2) / STEP)) : entries.length;
  const shown = entries.slice(-room);
  const [stop, setStop] = useState(-1);
  const [open, setOpen] = useState<number | null>(null);
  const tab = stop >= 0 && stop < shown.length ? stop : shown.length - 1;
  const current = open === null ? undefined : shown[open];
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const to = {
      ArrowLeft: tab - 1,
      ArrowRight: tab + 1,
      Home: 0,
      End: shown.length - 1,
    }[event.key];
    if (to === undefined || to < 0 || to >= shown.length) return;
    event.preventDefault();
    setStop(to);
    (event.currentTarget.children[to]?.firstElementChild as HTMLElement | null)?.focus();
  };
  return (
    <div className={cn("w-full min-w-0", className)}>
      <div ref={box} />
      {/* A short history hugs its blocks, so its two dates stay under the first and the last. */}
      <div
        style={{ maxWidth: Math.max(shown.length * 16, 224) }}
        className="flex w-full flex-col gap-1.5"
      >
        {!hideLabel && (
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 type-label-01">
            <span className="text-history-label">{label}</span>
            {summary && <span className="tabular-nums text-history-detail">{summary}</span>}
          </div>
        )}
        {/* biome-ignore lint/a11y/useSemanticElements: a list whose items take arrow keys */}
        <div
          role="list"
          aria-label={label}
          onKeyDown={move}
          onPointerLeave={() => setOpen(null)}
          className="flex h-8 w-full"
        >
          {shown.map((entry, i) => (
            // biome-ignore lint/a11y/useSemanticElements: matches the list around it
            <div key={entry.label} role="listitem" className="flex max-w-4 min-w-2 flex-1">
              <button
                type="button"
                tabIndex={i === tab ? 0 : -1}
                aria-label={`${entry.label}, ${entry.text}`}
                onFocus={() => {
                  setStop(i);
                  setOpen(i);
                }}
                onBlur={() => setOpen(null)}
                onPointerEnter={() => setOpen(i)}
                onClick={() => setOpen(i)}
                className="group/block flex h-full w-full cursor-default items-end px-px outline-none"
              >
                <span
                  className={cn(
                    "block w-full rounded-history transition-opacity duration-fast-02",
                    "group-focus-visible/block:outline-2 group-focus-visible/block:outline-offset-1 group-focus-visible/block:outline-focus",
                    BLOCKS[entry.tone],
                    open !== null && open !== i && "opacity-45",
                  )}
                />
              </button>
            </div>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="flex min-h-4 justify-between gap-3 type-helper-01 text-history-detail"
        >
          {current ? (
            <span>
              <span className="font-medium text-history-label">{current.label}</span> ·{" "}
              {current.text}
            </span>
          ) : (
            <>
              <span>{shown[0]?.label}</span>
              <span>{shown.at(-1)?.label}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
