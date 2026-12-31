import { ArrowRight } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { ShowMoreList } from "../show-more/show-more";
import { changeListWords } from "./words";

export interface Change {
  /** What changed, in Title Case: "Job Title". */
  label: string;
  /** The value before. Nothing reads "Not Set". */
  before: ReactNode;
  /** The value now. Nothing reads "Cleared". */
  after: ReactNode;
}

export interface ChangeListProps {
  /** Only what changed in one save, never the whole record. */
  changes: readonly Change[];
  /** How many to show before Show More. @default 5 */
  initial?: number;
  className?: string;
}

const nothing = (value: ReactNode) => value === null || value === undefined || value === "";

/** Finds the words that differ in the middle of two texts that start and end the same. */
export function changedWords(
  before: string,
  after: string,
): { start: string; before: string; after: string; end: string } | null {
  const a = before.split(/(\s+)/);
  const b = after.split(/(\s+)/);
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head += 1;
  let tail = 0;
  while (
    tail < a.length - head &&
    tail < b.length - head &&
    a[a.length - 1 - tail] === b[b.length - 1 - tail]
  )
    tail += 1;
  // Only worth pointing at when most of the text stayed.
  if (head + tail < Math.min(a.length, b.length) / 2 || a.length < 7) return null;
  return {
    start: a.slice(0, head).join(""),
    before: a.slice(head, a.length - tail).join(""),
    after: b.slice(head, b.length - tail).join(""),
    end: a.slice(a.length - tail).join(""),
  };
}

function Row({ label, before, after }: Change) {
  const words = useWords("changeList", changeListWords);
  const parts =
    typeof before === "string" && typeof after === "string" ? changedWords(before, after) : null;
  const long =
    typeof before === "string" && typeof after === "string" && before.length + after.length > 90;
  const from = <span className="sr-only">{words.from} </span>;
  const to = <span className="sr-only">{words.to} </span>;
  return (
    <div className="flex flex-col gap-y-0.5 type-body-compact-01 @xs:col-span-full @xs:grid @xs:grid-cols-subgrid @xs:items-baseline">
      <span className="type-label-01 text-activity-change-label @xs:pe-3">{label}</span>
      {parts ? (
        // The text once: what went is crossed out, and what came is marked.
        <span className="min-w-0 break-words text-activity-change-after @xs:col-span-3">
          {parts.start}
          {parts.before && (
            <>
              {from}
              <del className="text-activity-change-before decoration-1">{parts.before}</del>{" "}
            </>
          )}
          {parts.after && (
            <>
              {to}
              <ins className="rounded-[2px] bg-activity-change-after-background font-medium decoration-1 underline-offset-2">
                {parts.after}
              </ins>
            </>
          )}
          {parts.end}
        </span>
      ) : (
        <span
          className={cn(
            "flex min-w-0",
            // Two long texts are easier to compare one under the other.
            long
              ? "flex-col gap-1 @xs:col-span-3"
              : "flex-wrap items-baseline gap-x-2.5 @xs:contents",
          )}
        >
          <span
            className={cn(
              "min-w-0 break-words text-activity-change-before",
              long && "line-through decoration-1",
            )}
          >
            {from}
            {nothing(before) ? words.notSet : before}
          </span>
          {!long && (
            <span className="flex shrink-0 items-center text-activity-change-arrow">
              {/* No width, but a baseline, so the arrow stands on the same line as the values. */}
              {"\u200b"}
              <Icon icon={ArrowRight} size={12} weight="bold" />
            </span>
          )}
          <span
            className={cn(
              "min-w-0 break-words font-medium text-activity-change-after",
              nothing(after) && "text-activity-change-before",
            )}
          >
            {to}
            {nothing(after) ? words.cleared : after}
          </span>
        </span>
      )}
    </div>
  );
}

/**
 * One grid for every row: the name, the old value, the arrow and the new value line up, and each
 * column takes only the room it needs. With less room, the values go under their name.
 */
const GRID = [
  "gap-3.5 @xs:grid @xs:grid-cols-[fit-content(min(30%,10rem))_fit-content(34%)_auto_minmax(0,1fr)]",
  "@xs:gap-x-2.5 @xs:gap-y-2.5 @xs:*:col-span-full @xs:*:grid @xs:*:grid-cols-subgrid",
].join(" ");

/**
 * What changed in one save: each field with its value before and after. A long text shows once,
 * with only the words that differ marked.
 */
export function ChangeList({ changes, initial = 5, className }: ChangeListProps): ReactElement {
  const words = useWords("changeList", changeListWords);
  return (
    <div className={cn("@container min-w-0", className)}>
      <ShowMoreList
        initial={initial}
        label={words.changes}
        noun={words.changes}
        listClassName={GRID}
      >
        {changes.map((change) => (
          <Row key={change.label} {...change} />
        ))}
      </ShowMoreList>
    </div>
  );
}
