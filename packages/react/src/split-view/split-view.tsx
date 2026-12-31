import { ArrowLeft, ArrowsIn, ArrowsOut } from "@phosphor-icons/react";
import {
  Fragment,
  type ReactElement,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { CloseButton, IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { focusTarget } from "../lib/focus-target";
import { quietScrollbar, scrollFocus } from "../lib/scroll-focus";
import { scrollerOf } from "../lib/scroller";
import { Splitter } from "../lib/splitter";
import { useStepMotion } from "../lib/step-motion";
import { useStored } from "../lib/stored";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { splitViewWords } from "./words";

export interface SplitColumn {
  /** Stays the same while the column shows another record: "list", "invoice". */
  id: string;
  /** Names it, in Title Case: "Invoices", or the record: "Invoice 2087". */
  title: string;
  /** A few quiet words after the title, such as a count. */
  note?: ReactNode;
  /** Small buttons in the column's header. */
  actions?: ReactNode;
  /** What the column shows. */
  content: ReactNode;
  /** Stays at the bottom of the column. */
  footer?: ReactNode;
  /** Width to begin with, in pixels. The last column takes the room that is left. @default 340 */
  width?: number;
  /** The least width people can drag it to, in pixels. @default 260 */
  minWidth?: number;
  /** Space around the content. `none` lets a list or a table reach the edges. @default "none" */
  padding?: "none" | "md";
}

export interface SplitViewProps {
  /**
   * What is open, from the list to the deepest level: one to three columns. Add the next one
   * when people choose something, and take it away in `onClose`.
   */
  columns: readonly SplitColumn[];
  /** Closes a column and those after it. Called by ✕, by Back and by Escape. */
  onClose: (id: string) => void;
  /** Shown beside the list while nothing is chosen, when there is room. */
  empty?: ReactNode;
  /** Lets people give one column all the room. @default true */
  expandable?: boolean;
  /** Remembers the widths under this key in local storage. */
  storageKey?: string;
  className?: string;
}

const ROOM = 360;

/**
 * A list with the chosen record beside it, and one more level beside that. It shows as many
 * columns as fit, the deepest ones first. On a phone each column is a screen of its own, with
 * Back at the top, and the list keeps its place.
 */
export function SplitView({
  columns,
  onClose,
  empty,
  expandable = true,
  storageKey,
  className,
}: SplitViewProps): ReactElement {
  const words = useWords("splitView", splitViewWords);
  const base = useId();
  const [attach, room, box] = useWidth<HTMLDivElement>();
  const [saved, save] = useStored<Record<string, number>>(storageKey, {});
  const [live, setLive] = useState<{ id: string; px: number } | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const least = (column: SplitColumn) => column.minWidth ?? 260;
  const wanted = (column: SplitColumn) =>
    live?.id === column.id ? live.px : (saved[column.id] ?? column.width ?? 340);

  // The deepest column always shows. Those before it join while there is room for them.
  const deepest = columns.length - 1;
  let first = deepest;
  let taken = Math.max(ROOM, columns[deepest] ? least(columns[deepest]) : 0);
  while (first > 0) {
    const before = columns[first - 1] as SplitColumn;
    if (room > 0 && taken + least(before) > room) break;
    taken += least(before);
    first -= 1;
  }
  const full = columns.findIndex((column) => column.id === expanded);
  const shows = (i: number) => (full >= 0 ? i === full : i >= first);
  const start = full >= 0 ? full : first;
  const end = full >= 0 ? full : deepest;
  const single = start === end;
  const withEmpty = columns.length === 1 && empty !== undefined && room >= 640;

  // What the widths may be, so the last column never gets too narrow.
  const widths = new Map<string, number>();
  let left = room - ROOM;
  for (let i = start; i < end || (withEmpty && i === start); i += 1) {
    const column = columns[i] as SplitColumn;
    let later = 0;
    for (let j = i + 1; j < end; j += 1) later += least(columns[j] as SplitColumn);
    const width = Math.max(least(column), Math.min(wanted(column), left - later));
    widths.set(column.id, width);
    left -= width;
  }
  const most = (id: string) => {
    const others = [...widths].reduce((sum, [key, px]) => (key === id ? sum : sum + px), 0);
    return Math.max(260, room - ROOM - others);
  };

  // Moving a level deeper, or back.
  const play = useStepMotion("x");
  const depth = useRef(columns.length);
  const homes = useRef<(HTMLElement | null)[]>([]);
  const places = useRef<number[]>([]);
  const path = columns.map((column) => column.id).join("/");
  const column = (id: string) => document.getElementById(`${base}-${id}`);

  // Remembers what people pressed to go deeper, and where the page was, before it changes.
  const remember = (pressed: EventTarget) => {
    const level = columns.length;
    const scroller = box && scrollerOf(box);
    homes.current[level] = (pressed as Element).closest<HTMLElement>("a,button,[tabindex]");
    places.current[level] = scroller ? scroller.scrollTop : window.scrollY;
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when a level opens or closes
  useLayoutEffect(() => {
    const before = depth.current;
    const now = columns.length;
    depth.current = now;
    if (full < 0 && expanded) setExpanded(null);
    if (before === now) return;
    const last = columns[now - 1];
    const el = last && column(last.id);
    if (!el || !box) return;
    const scroller = scrollerOf(box);
    const phone = !scroller || scroller !== el.querySelector("[data-column-body]");
    if (now > before) {
      play(1, el);
      if (single) {
        if (phone) (scroller ?? window).scrollTo({ top: 0, behavior: "instant" });
        focusTarget(el);
      }
      return;
    }
    if (single) {
      play(-1, el);
      const top = places.current[now];
      if (phone && top !== undefined) (scroller ?? window).scrollTo({ top, behavior: "instant" });
    }
    const home = homes.current[now];
    if (el.contains(document.activeElement)) return;
    if (home?.isConnected) home.focus({ preventScroll: true });
    else if (single) focusTarget(el);
  }, [path]);

  return (
    <div
      ref={attach}
      data-single={single || undefined}
      onClickCapture={(event) => remember(event.target)}
      className={cn(
        "flex min-h-0 w-full min-w-0 flex-1 overflow-clip rounded-split border border-split-border bg-split-background",
        className,
      )}
    >
      {columns.map((each, i) => {
        const visible = shows(i);
        const last = i === end;
        const sized = widths.get(each.id);
        const back = i > 0 && i === start;
        return (
          <Fragment key={each.id}>
            <section
              id={`${base}-${each.id}`}
              aria-label={each.title}
              // Hidden, not gone, so a list keeps its place, its search and its choices.
              hidden={!visible}
              style={sized === undefined ? undefined : { width: sized }}
              onKeyDown={(event) => {
                if (event.key !== "Escape" || event.defaultPrevented || i === 0) return;
                event.stopPropagation();
                if (expanded) setExpanded(null);
                else onClose(each.id);
              }}
              className={cn(
                "min-h-0 min-w-0 flex-col outline-none",
                visible && "flex",
                sized === undefined ? "flex-1" : "shrink-0",
              )}
            >
              <header className="flex min-h-11 shrink-0 items-center gap-1 border-split-border border-b ps-4 pe-2">
                {back && full < 0 && (
                  <IconButton
                    icon={ArrowLeft}
                    label={words.backTo(columns[i - 1]?.title ?? "")}
                    className="-ms-2 max-md:size-control-lg"
                    onClick={() => onClose(each.id)}
                  />
                )}
                <h2 className="m-0 min-w-0 truncate type-heading-compact-01 text-split-title">
                  {each.title}
                </h2>
                {each.note !== undefined && (
                  <span className="ms-1 shrink-0 type-label-01 text-split-note tabular-nums">
                    {each.note}
                  </span>
                )}
                <span className="flex-1" />
                {each.actions}
                {expandable && i > 0 && columns.length > 1 && (full === i || !back) && (
                  <IconButton
                    icon={full === i ? ArrowsIn : ArrowsOut}
                    label={full === i ? words.showOthers : words.expandColumn(each.title)}
                    tooltip={full === i ? words.showOthers : words.expand}
                    size="sm"
                    onClick={() => setExpanded(full === i ? null : each.id)}
                  />
                )}
                {i > 0 && !(back && full < 0) && (
                  <CloseButton label={words.close(each.title)} onClick={() => onClose(each.id)} />
                )}
              </header>
              <div
                data-column-body=""
                ref={scrollFocus}
                className={cn(
                  "min-h-0 flex-1 md:overflow-y-auto md:overscroll-contain",
                  quietScrollbar,
                  "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                  each.padding === "md" && "p-4",
                )}
              >
                {each.content}
              </div>
              {each.footer && (
                <div className="shrink-0 border-split-border border-t px-4 py-3">{each.footer}</div>
              )}
            </section>
            {visible && (!last || withEmpty) && (
              <Splitter
                label={words.resize(each.title)}
                controls={`${base}-${each.id}`}
                axis="x"
                size={sized ?? 0}
                min={least(each)}
                max={most(each.id)}
                onResize={(px) => setLive({ id: each.id, px })}
                onDone={(px) => {
                  setLive(null);
                  save({ ...saved, [each.id]: px });
                }}
                onReset={() => {
                  const { [each.id]: _, ...rest } = saved;
                  save(rest);
                }}
              />
            )}
          </Fragment>
        );
      })}
      {withEmpty && (
        <div className="flex min-w-0 flex-1 items-center justify-center p-6">{empty}</div>
      )}
    </div>
  );
}
