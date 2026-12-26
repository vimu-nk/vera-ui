import { ArrowRight } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { EmptyValue } from "../formatted-value/formatted-value";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { ShowMoreList } from "../show-more/show-more";
import { changeListWords } from "./words";

export interface Change {
  /** What changed, in Title Case: "Job Title". */
  label: string;
  /** The value before. Nothing means it was not set. */
  before: ReactNode;
  /** The value now. Nothing means it was cleared. */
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
  const old = nothing(before) ? (
    <EmptyValue />
  ) : parts ? (
    <>
      {parts.start}
      {parts.before && <del className="decoration-1">{parts.before}</del>}
      {parts.end}
    </>
  ) : (
    before
  );
  const fresh = nothing(after) ? (
    <EmptyValue label={words.cleared} />
  ) : parts ? (
    <>
      {parts.start}
      {parts.after && (
        <ins className="rounded-[2px] bg-activity-change-after-background no-underline">
          {parts.after}
        </ins>
      )}
      {parts.end}
    </>
  ) : (
    after
  );
  return (
    <div className="grid grid-cols-1 py-1 type-body-compact-01 @md:col-span-full @md:grid-cols-subgrid">
      <span className="text-activity-change-label">{label}</span>
      <span
        className={cn(
          "min-w-0",
          long ? "flex flex-col gap-1" : "flex flex-wrap items-center gap-x-2",
        )}
      >
        <span className="min-w-0 break-words text-activity-change-before">
          <span className="sr-only">{words.from} </span>
          {old}
        </span>
        <span className={cn("min-w-0", long ? "flex items-start gap-1.5" : "contents")}>
          <Icon
            icon={ArrowRight}
            size={12}
            weight="bold"
            className={cn("shrink-0 text-activity-change-arrow", long && "mt-1")}
          />
          <span className="min-w-0 break-words font-medium text-activity-change-after">
            <span className="sr-only">{words.to} </span>
            {fresh}
          </span>
        </span>
      </span>
    </div>
  );
}

/**
 * One grid for every row, so the names take only the room of the longest one and the values
 * still line up. Names past 10rem wrap.
 */
const GRID = [
  "@md:grid @md:grid-cols-[fit-content(10rem)_minmax(0,1fr)] @md:gap-x-6",
  "@md:*:col-span-full @md:*:grid @md:*:grid-cols-subgrid",
].join(" ");

/**
 * What changed in one save: each field with its value before and after. In long text only the
 * words that differ are marked.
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
