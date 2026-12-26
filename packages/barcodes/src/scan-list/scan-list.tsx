import {
  ArrowUUpLeft,
  CheckCircle,
  CircleDashed,
  CircleHalf,
  Minus,
  Plus,
  Question,
  Trash,
  Warning,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  announce,
  Button,
  Icon,
  IconButton,
  type IconComponent,
  RollingNumber,
  SegmentedControl,
} from "@vera-ui/react";
import {
  cn,
  folding,
  prefersReducedMotion,
  useLeaving,
  useWords,
  withNode,
} from "@vera-ui/react/kit";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { scanListWords } from "../words";
import type { ScanItem, ScanListState } from "./use-scan-list";

export interface ScanListProps {
  /** Names the list, in Title Case: "Order PO-2281". */
  title: string;
  /** From `useScanList`. */
  list: ScanListState;
  /** What one piece is called, one and many. @default ["item", "items"] */
  noun?: readonly [string, string];
  /** @default 2 */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

interface Row {
  id: string;
  item?: ScanItem;
  name: string;
  note?: string;
  quantity: number;
  count: number;
}

type View = "all" | "missing" | "found" | "extra";

const stateOf = (
  { item, count, quantity }: Row,
  words: typeof scanListWords,
): { icon: IconComponent; color: string; said: string } => {
  if (!item) return { icon: Question, color: "text-support-danger-icon", said: words.notOnList };
  if (count > quantity)
    return {
      icon: Warning,
      color: "text-support-warning-icon",
      said: words.tooMany(count - quantity),
    };
  if (count === quantity)
    return { icon: CheckCircle, color: "text-support-success-icon", said: words.complete };
  if (count > 0)
    return {
      icon: CircleHalf,
      color: "text-support-info-icon",
      said: words.toFind(quantity - count),
    };
  return { icon: CircleDashed, color: "text-text-helper", said: words.notFound };
};

/**
 * Checks things against a list as they are scanned: what is here, what is missing and what does
 * not belong. One mark stands for one piece. Counts can be corrected by hand, and the last scan
 * can be taken back.
 */
export function ScanList({
  title,
  list,
  noun: givenNoun,
  headingLevel = 2,
  className,
}: ScanListProps): ReactElement {
  const words = useWords("scanList", scanListWords);
  const noun = givenNoun ?? [words.item, words.items];
  const { items, value, expected, found, surplus, missing, last, undo } = list;
  const [view, setView] = useState<View>("all");
  const rows: Row[] = [
    ...Object.entries(value.extras).map(([code, count]) => ({
      id: `extra:${code}`,
      name: code,
      quantity: 0,
      count,
    })),
    ...items.map((item) => ({
      id: item.id,
      item,
      name: item.name,
      note: item.note,
      quantity: item.quantity ?? 1,
      count: value.counts[item.id] ?? 0,
    })),
  ];
  const isExtra = (row: Row) => row.count > row.quantity;
  const isMissing = (row: Row) => row.count < row.quantity;
  const views: Record<View, Row[]> = {
    all: rows,
    missing: rows.filter(isMissing),
    found: rows.filter((row) => row.item && row.count > 0),
    extra: rows.filter(isExtra),
  };
  const now = view === "extra" && surplus === 0 ? "all" : view;
  const Heading = `h${headingLevel}` as "h2";
  const done = missing.length === 0;

  return (
    <section
      aria-label={title}
      className={cn(
        "@container flex min-h-0 min-w-0 flex-col overflow-hidden rounded-container border border-border-subtle-01 bg-layer-01",
        className,
      )}
    >
      <header className="flex shrink-0 flex-col gap-3 border-b border-border-subtle-01 p-4">
        <div className="flex items-baseline justify-between gap-4">
          <Heading className="m-0 min-w-0 type-heading-02 break-words text-text-primary">
            {title}
          </Heading>
          <p className="m-0 shrink-0 type-body-01 text-text-secondary">
            {withNode(
              (slot) => words.foundOf(slot, expected, expected === 1 ? noun[0] : noun[1]),
              <RollingNumber
                value={found}
                className={cn(
                  "type-heading-03",
                  done ? "text-support-success-text" : "text-text-primary",
                )}
              />,
            )}
          </p>
        </div>
        <Track found={found} expected={expected} surplus={surplus} />
        <SegmentedControl
          aria-label={words.show}
          size="sm"
          fullWidth
          value={now}
          onValueChange={(next) => setView(next as View)}
          options={[
            { value: "all", label: words.all },
            { value: "missing", label: words.missing, count: views.missing.length },
            { value: "found", label: words.found, count: views.found.length },
            ...(surplus > 0
              ? [{ value: "extra", label: words.extra, count: views.extra.length }]
              : []),
          ]}
        />
      </header>
      <LastScan list={list} undo={undo} />
      <Rows rows={views[now]} list={list} lit={last} empty={words[EMPTY[now]]} />
    </section>
  );
}

const EMPTY = {
  all: "noItems",
  missing: "noneMissing",
  found: "noneFound",
  extra: "noneExtra",
} as const;

/** Found in green, and what does not belong at the far end. */
function Track({
  found,
  expected,
  surplus,
}: {
  found: number;
  expected: number;
  surplus: number;
}): ReactElement {
  const whole = Math.max(1, expected + surplus);
  const part =
    "h-full rounded-full transition-[width] duration-moderate-02 ease-productive-standard reduced-motion:transition-none";
  return (
    <div
      aria-hidden="true"
      className="flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-progress-track"
    >
      <span
        className={cn(part, "bg-support-success-icon")}
        style={{ width: `${(found / whole) * 100}%` }}
      />
      <span className="flex-1" />
      {surplus > 0 && (
        <span
          className={cn(part, "bg-support-danger-icon")}
          style={{ width: `${(surplus / whole) * 100}%` }}
        />
      )}
    </div>
  );
}

const LOOK = {
  good: {
    icon: CheckCircle,
    box: "bg-support-success-bg-subtle",
    color: "text-support-success-icon",
  },
  warn: { icon: Warning, box: "bg-support-warning-bg-subtle", color: "text-support-warning-icon" },
  bad: {
    icon: WarningCircle,
    box: "bg-support-danger-bg-subtle",
    color: "text-support-danger-icon",
  },
};

function LastScan({
  list: { last },
  undo,
}: {
  list: ScanListState;
  undo: (() => void) | null;
}): ReactElement {
  const words = useWords("scanList", scanListWords);
  // It keeps its words while it folds away.
  const [kept, setKept] = useState(last);
  if (last && last !== kept) setKept(last);
  const told = useRef(last?.id);
  useEffect(() => {
    if (last && last.id !== told.current)
      announce(last.message, last.tone === "bad" ? "assertive" : "polite");
    told.current = last?.id;
  }, [last]);
  const look = kept && LOOK[kept.tone];
  return (
    <div className={cn("shrink-0", folding(!last))} inert={!last}>
      <div className="min-h-0 overflow-hidden">
        {kept && look && (
          <div
            key={kept.id}
            className={cn(
              "flex min-h-11 items-center gap-2.5 border-b border-border-subtle-01 px-4 py-1.5",
              look.box,
            )}
          >
            <Icon
              icon={look.icon}
              weight="fill"
              size="md"
              className={cn("shrink-0 animate-pop reduced-motion:animate-none", look.color)}
            />
            <span className="min-w-0 flex-1 type-body-compact-01 font-medium break-words text-text-primary">
              {kept.message}
            </span>
            {undo && (
              <Button
                size="sm"
                variant="ghost"
                startIcon={<Icon icon={ArrowUUpLeft} />}
                onClick={() => {
                  undo();
                  announce(words.takenBack);
                }}
              >
                {words.undo}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Rows({
  rows,
  list,
  lit,
  empty,
}: {
  rows: readonly Row[];
  list: ScanListState;
  lit: ScanListState["last"];
  empty: string;
}): ReactElement {
  const words = useWords("scanList", scanListWords);
  // Only a real change of the rows counts as leaving, not a new array with the same ones.
  const key = rows.map((row) => `${row.id} ${row.count}`).join("|");
  const [steady, setSteady] = useState({ key, rows });
  if (steady.key !== key) setSteady({ key, rows });
  const shown = useLeaving(steady.key === key ? steady.rows : rows);
  const box = useRef<HTMLUListElement>(null);
  const row = lit?.row;
  const id = lit?.id;
  // biome-ignore lint/correctness/useExhaustiveDependencies: each scan shows its row, also the same one twice
  useEffect(() => {
    if (!row || !box.current) return;
    const found = [...box.current.children].find(
      (each) =>
        (each as HTMLElement).dataset.row === row ||
        (each as HTMLElement).dataset.row === `extra:${row}`,
    ) as HTMLElement | undefined;
    if (!found) return;
    // Only the list scrolls. The page and the camera stay where they are.
    const { top, bottom } = found.getBoundingClientRect();
    const view = box.current.getBoundingClientRect();
    if (top >= view.top && bottom <= view.bottom) return;
    box.current.scrollBy({
      top: top - view.top - (view.height - (bottom - top)) / 2,
      behavior: prefersReducedMotion(found) ? "auto" : "smooth",
    });
  }, [row, id]);

  if (shown.length === 0)
    return (
      <p className="m-0 animate-enter px-4 py-6 text-center type-body-01 text-text-secondary reduced-motion:animate-none">
        {empty}
      </p>
    );
  return (
    <ul
      ref={box}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a list that scrolls needs the keyboard
      tabIndex={0}
      aria-label={words.list}
      className="m-0 min-h-0 flex-1 list-none overflow-y-auto overscroll-contain p-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
    >
      {shown.map(({ item: each, leaving }) => {
        const isLit = row === each.id || `extra:${row}` === each.id;
        return (
          <li key={each.id} data-row={each.id} className={folding(leaving)} inert={leaving}>
            <div className="min-h-0 overflow-hidden">
              <RowLine
                key={isLit ? id : "still"}
                row={each}
                lit={isLit}
                onCount={(count) =>
                  each.item ? list.setCount(each.id, count) : list.removeExtra(each.name)
                }
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function RowLine({
  row,
  lit,
  onCount,
}: {
  row: Row;
  lit: boolean;
  onCount: (count: number) => void;
}): ReactElement {
  const { item, name, note, quantity, count } = row;
  const words = useWords("scanList", scanListWords);
  const { icon, color, said } = stateOf(row, words);
  return (
    <div
      className={cn(
        "flex items-center gap-3 border-b border-border-subtle-01 py-2.5 ps-4 pe-2 [li:last-child_&]:border-b-0",
        lit && "animate-flash reduced-motion:animate-none",
      )}
    >
      <Icon
        icon={icon}
        size="md"
        weight={count >= quantity || !item ? "fill" : "regular"}
        className={cn("shrink-0", color)}
      />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "m-0 type-body-compact-01 font-medium break-words text-text-primary",
            !item && "font-mono",
          )}
        >
          {name}
        </p>
        <p className="m-0 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 type-helper-01 text-text-secondary">
          {quantity > 1 && quantity <= 12 && <Pieces count={count} quantity={quantity} />}
          <span>{said}</span>
          {note && <span className="text-text-helper">{note}</span>}
        </p>
      </div>
      <span className="shrink-0 type-body-compact-01 tabular-nums text-text-secondary">
        {withNode(
          (slot) => (item ? words.countOf(slot, quantity) : slot),
          <RollingNumber value={count} className="font-semibold text-text-primary" />,
        )}
      </span>
      {item ? (
        <span className="flex shrink-0">
          <IconButton
            size="sm"
            icon={Minus}
            label={words.oneLessOf(name)}
            tooltip={words.oneLess}
            disabled={count === 0}
            onClick={() => onCount(count - 1)}
          />
          <IconButton
            size="sm"
            icon={Plus}
            label={words.oneMoreOf(name)}
            tooltip={words.oneMore}
            onClick={() => onCount(count + 1)}
          />
        </span>
      ) : (
        <span className="flex w-12 shrink-0 justify-end">
          <IconButton
            size="sm"
            icon={Trash}
            label={words.removeNamed(name)}
            tooltip={words.remove}
            onClick={() => onCount(0)}
          />
        </span>
      )}
    </div>
  );
}

/** One mark for one piece, filled as they come in. */
function Pieces({ count, quantity }: { count: number; quantity: number }): ReactElement {
  return (
    <span aria-hidden="true" className="flex gap-0.5">
      {Array.from({ length: Math.max(quantity, Math.min(count, quantity + 3)) }, (_, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: marks only have a place
          key={i}
          className={cn(
            "h-2.5 w-1.5 rounded-[2px] transition-colors duration-moderate-01",
            i >= quantity
              ? "bg-support-warning-icon"
              : i < count
                ? "bg-support-success-icon"
                : "bg-progress-track",
          )}
        />
      ))}
    </span>
  );
}
