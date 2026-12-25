import { announce } from "@vera-ui/react";
import {
  type Carried,
  closeHint,
  justDragged,
  MINUTE,
  snapTo,
  type TimeScale,
  takeIn,
  trackDrag,
} from "@vera-ui/react/kit";
import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";

/** Where something is on a plan: from when to when, and how far down: meters of quay, or a bay. */
export interface Spot {
  from: number;
  to: number;
  row: number;
}

/** What is wrong with a spot, the worst first. */
export interface SpotVerdict {
  words: string[];
  blocked: boolean;
}

export type Grip = "move" | "start" | "end";

export interface InHand<Item> {
  how: Grip | "keys" | "carry";
  item: Item;
  spot: Spot;
  verdict: SpotVerdict;
}

/** Which parts of its place can still change. A vessel at the quay can only leave later. */
export interface Freedom {
  start: boolean;
  end: boolean;
  row: boolean;
}

interface HandOptions<Item> {
  box: RefObject<HTMLElement | null>;
  body: RefObject<HTMLElement | null>;
  scale: TimeScale;
  /** Minutes that a move jumps by. */
  step: number;
  /** Everything on the plan, in reading order. */
  items: readonly { item: Item; spot: Spot }[];
  /** The rows under a place on the plan, in pixels from its top. Not rounded yet. */
  rowAt: (y: number) => number;
  yOf: (row: number) => number;
  /** Puts a row on the nearest one something can have. */
  settle: (item: Item, row: number) => number;
  /** The next row for a press of an arrow key. */
  nextRow: (item: Item, row: number, by: 1 | -1) => number;
  title: (item: Item) => string;
  freedom: (item: Item) => Freedom;
  judge: (item: Item, spot: Spot) => SpotVerdict;
  commit: (item: Item, spot: Spot) => void;
  /** Says a spot in words, for screen readers. */
  say: (item: Item, spot: Spot) => string;
  open: (id: string | null) => void;
  /** The width of the column on the left and the height above and below, which cover the plan. */
  covered: { left: number; top: number; bottom: number };
  /** Finds what is brought here from a list. */
  bring?: (carried: Carried) => { item: Item; minutes: number } | null;
}

/**
 * Moves things over a plan that has time along the top and a place down the side: with the
 * pointer, with the keyboard, or brought in from a list. Every spot is looked at before anything
 * is saved, so people see a problem while it is still in their hand.
 */
export function useHand<Item extends { id: string }>(options: HandOptions<Item>) {
  const [held, setHeld] = useState<InHand<Item> | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const hold = useRef<InHand<Item> | null>(null);
  /** The one that was just put down, which must not glide to where it already is. */
  const still = useRef<string | null>(null);
  const now = useRef(options);
  now.current = options;

  const take = (next: Omit<InHand<Item>, "verdict"> | null) => {
    const was = hold.current;
    if (!next) {
      hold.current = null;
      setHeld(null);
      return;
    }
    if (!was) closeHint();
    else if (
      was.spot.from === next.spot.from &&
      was.spot.to === next.spot.to &&
      was.spot.row === next.spot.row
    )
      return;
    hold.current = { ...next, verdict: now.current.judge(next.item, next.spot) };
    setHeld(hold.current);
  };
  const put = (item: Item, spot: Spot, before?: Spot) => {
    if (before && before.from === spot.from && before.to === spot.to && before.row === spot.row)
      return;
    still.current = item.id;
    now.current.commit(item, spot);
  };
  const pointAt = (at: { x: number; y: number }) => {
    const area = now.current.body.current?.getBoundingClientRect();
    return { x: at.x - (area?.left ?? 0), y: at.y - (area?.top ?? 0) };
  };
  const refuse = (words: readonly string[]) =>
    announce(`Not moved. ${words.join(". ")}.`, "assertive");

  const drag = (event: PointerEvent, item: Item, grip: Grip) => {
    const { freedom, items, scale } = now.current;
    const free = freedom(item);
    const before = items.find((each) => each.item.id === item.id)?.spot;
    // At the quay already: what is left to change is when it leaves.
    const how: Grip = grip === "move" && !free.start && !free.row && free.end ? "end" : grip;
    if (!before || (how === "move" ? !free.start && !free.row : !free[how])) return;
    event.stopPropagation();
    const grabbed = pointAt({ x: event.clientX, y: event.clientY });
    const off = {
      x: grabbed.x - scale.x(how === "end" ? before.to : before.from),
      y: grabbed.y - now.current.yOf(before.row),
    };
    trackDrag(event, {
      scrolls: () => [now.current.box.current],
      onStart: () => now.current.open(null),
      onMove: (point) => {
        const { scale, step, rowAt, settle } = now.current;
        const at = pointAt(point);
        const time = snapTo(scale.at(Math.max(0, at.x - off.x)), step, scale.timeZone);
        const least = step * MINUTE;
        const length = before.to - before.from;
        const spot =
          how === "start"
            ? { ...before, from: Math.min(time, before.to - least) }
            : how === "end"
              ? { ...before, to: Math.max(time, before.from + least) }
              : {
                  from: free.start ? time : before.from,
                  to: free.start ? time + length : before.to,
                  row: free.row ? settle(item, rowAt(at.y - off.y)) : before.row,
                };
        take({ how, item, spot });
      },
      onEnd: (dropped) => {
        const end = hold.current;
        take(null);
        if (!dropped || !end) return;
        if (end.verdict.blocked) refuse(end.verdict.words);
        else put(item, end.spot, before);
      },
    });
  };

  const { bring } = options;
  const takes = Boolean(bring);
  // biome-ignore lint/correctness/useExhaustiveDependencies: it reads the newest options from a ref
  useEffect(() => {
    if (!takes) return;
    return takeIn({
      element: () => now.current.box.current,
      over: (carried, point) => {
        const found = point && now.current.bring?.(carried);
        if (!found) return take(null);
        const { scale, step, rowAt, settle } = now.current;
        const at = pointAt(point);
        const from = snapTo(scale.at(Math.max(0, at.x)), step, scale.timeZone);
        take({
          how: "carry",
          item: found.item,
          spot: {
            from,
            to: from + found.minutes * MINUTE,
            row: settle(found.item, rowAt(at.y)),
          },
        });
      },
      drop: () => {
        const end = hold.current;
        if (!end) return false;
        if (end.verdict.blocked) {
          refuse(end.verdict.words);
          return false;
        }
        put(end.item, end.spot);
        return true;
      },
    });
  }, [takes]);

  /** Brings a spot into sight, beside the names and under the ruler. */
  const reveal = ({ from, row }: Spot) => {
    const { box, scale, yOf, covered } = now.current;
    const el = box.current;
    if (!el) return;
    const x = scale.x(from);
    const y = yOf(row);
    const wide = el.clientWidth - covered.left;
    if (x < el.scrollLeft) el.scrollLeft = Math.max(0, x - 24);
    else if (x > el.scrollLeft + wide - 80) el.scrollLeft = x - wide + 160;
    const tall = el.clientHeight - covered.top - covered.bottom;
    if (y < el.scrollTop) el.scrollTop = Math.max(0, y - 12);
    else if (y + 40 > el.scrollTop + tall) el.scrollTop = y + 52 - tall;
  };
  const focusOn = (id: string) => {
    const found = now.current.items.find((each) => each.item.id === id);
    if (!found) return;
    setActive(id);
    reveal(found.spot);
    requestAnimationFrame(() =>
      now.current.body.current
        ?.querySelector<HTMLElement>(`[data-item="${CSS.escape(id)}"]`)
        ?.focus({ preventScroll: true }),
    );
  };

  const press = (event: KeyboardEvent, item: Item) => {
    const { items, scale, step, freedom, title, say, nextRow, yOf } = now.current;
    const { key } = event;
    const mine = hold.current;
    const carrying = mine?.how === "keys" && mine.item.id === item.id;
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[key] as
      | 1
      | -1
      | undefined;
    const upright = key === "ArrowUp" || key === "ArrowDown";
    const spot = items.find((each) => each.item.id === item.id)?.spot;
    if (!spot) return;
    if (key === " " && !carrying) {
      event.preventDefault();
      const free = freedom(item);
      if (!free.start && !free.end && !free.row) {
        announce(`${title(item)} can't be moved.`);
        return;
      }
      now.current.open(null);
      take({ how: "keys", item, spot });
      announce(
        free.start
          ? "Picked up. Use the arrow keys to move it, Shift and the arrow keys to change when it ends, Space to put it down, Escape to leave it where it was."
          : "Picked up. Use the left and right arrow keys to change when it ends, Space to put it down, Escape to leave it as it was.",
        "assertive",
      );
      return;
    }
    if (carrying && mine) {
      if (key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        take(null);
        announce(`${title(item)} stays where it was.`, "assertive");
      } else if (key === " " || key === "Enter") {
        event.preventDefault();
        if (mine.verdict.blocked) {
          announce(`It can't go here. ${mine.verdict.words.join(". ")}.`, "assertive");
          return;
        }
        take(null);
        put(item, mine.spot, spot);
      } else if (by) {
        event.preventDefault();
        const free = freedom(item);
        const shift = by * step * MINUTE;
        const next = { ...mine.spot };
        if (upright) {
          if (free.row) next.row = nextRow(item, next.row, by);
        } else if (event.shiftKey || !free.start) {
          if (free.end) next.to = Math.max(next.from + step * MINUTE, next.to + shift);
        } else {
          next.from += shift;
          next.to += shift;
        }
        take({ how: "keys", item, spot: next });
        reveal(next);
        announce([say(item, next), ...(hold.current?.verdict.words ?? [])].join(". "), "assertive");
      }
      return;
    }
    if (!by && key !== "Home" && key !== "End") return;
    event.preventDefault();
    if (!by) {
      const next = key === "Home" ? items[0] : items[items.length - 1];
      if (next) focusOn(next.item.id);
      return;
    }
    // The nearest one on that side, where going sideways counts more than drifting off the line.
    const x = scale.x(spot.from);
    const y = yOf(spot.row);
    const next = items
      .filter((each) => each.item.id !== item.id)
      .map((each) => {
        const dx = scale.x(each.spot.from) - x;
        const dy = yOf(each.spot.row) - y;
        const along = (upright ? dy : dx) * by;
        return { id: each.item.id, along, far: along + Math.abs(upright ? dx : dy) * 2 };
      })
      .filter((each) => each.along > 0)
      .sort((a, b) => a.far - b.far)[0];
    if (next) focusOn(next.id);
  };

  // Bars keep the same handlers, so only the ones that change are drawn again.
  const act = useRef({ drag, press });
  act.current = { drag, press };
  const [on] = useState(() => ({
    down: (event: PointerEvent, item: Item, grip: Grip) => act.current.drag(event, item, grip),
    key: (event: KeyboardEvent, item: Item) => act.current.press(event, item),
    click: (item: Item) => {
      if (!justDragged()) now.current.open(item.id);
    },
    focus: (item: Item) => setActive(item.id),
    blur: () => {
      if (hold.current?.how !== "keys") return;
      hold.current = null;
      setHeld(null);
    },
  }));
  const tabStop = options.items.some((each) => each.item.id === active)
    ? active
    : (options.items[0]?.item.id ?? null);
  return { held, on, still, tabStop };
}

export type HandActions<Item extends { id: string }> = ReturnType<typeof useHand<Item>>["on"];
