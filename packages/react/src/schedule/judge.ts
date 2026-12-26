import { toDay } from "../lib/time";
import { closedSpans, type WorkingWeek } from "../working-hours/hours";
import {
  eachDay,
  isAllDay,
  placeAt,
  pushAlong,
  type ScheduleItem,
  type SchedulePlace,
  type Span,
  spanOf,
} from "./items";
import { atHour, MINUTE } from "./time-scale";
import { scheduleWords } from "./words";

/** What to do when something lands on something else. */
export type WhenBusy = "warn" | "push" | "block" | "allow";

/** Why a place is not good. Text alone forbids it, `{ warning }` only tells. */
export type PlaceCheck<Item> = (
  item: Item | null,
  place: SchedulePlace,
) => string | { warning: string } | null | undefined | false;

export interface Verdict<Item> {
  /** Short sentences, the worst first. */
  words: string[];
  /** It cannot go here. */
  blocked: boolean;
  /** What moves along to make room. */
  pushed: { item: Item; span: Span }[];
}

/** An item with the time on the road around it. */
export const withTravel = (item: ScheduleItem, span: Span): Span => ({
  from: span.from - (item.travel?.before ?? 0) * MINUTE,
  to: span.to + (item.travel?.after ?? 0) * MINUTE,
});

/** Looks at a place before anything is saved, so people see a problem while they still move. */
export function judge<Item extends ScheduleItem>({
  item,
  span,
  resource,
  others,
  whenBusy,
  check,
  hours,
  timeZone,
  say = scheduleWords,
}: {
  item: Item | null;
  span: Span;
  resource: string | undefined;
  /** Everything else in the same row. */
  others: readonly Item[];
  whenBusy: WhenBusy;
  check?: PlaceCheck<Item>;
  hours?: WorkingWeek;
  timeZone?: string;
  /** The sentences, for another language than English. @default English */
  say?: typeof scheduleWords;
}): Verdict<Item> {
  const words: string[] = [];
  let blocked = false;
  const wide = item ? withTravel(item, span) : span;
  const said = check?.(
    item,
    item
      ? placeAt(item, span, resource, timeZone)
      : { start: new Date(span.from), end: new Date(span.to), resource },
  );
  if (said) {
    words.push(typeof said === "string" ? said : said.warning);
    blocked = typeof said === "string";
  }
  const pushed = whenBusy === "push" ? pushAlong(others, wide, timeZone) : [];
  if (whenBusy !== "allow") {
    const hit = others.filter((other) => {
      const at = pushed.find((each) => each.item === other)?.span ?? spanOf(other, timeZone);
      const around = withTravel(other, at);
      return around.from < wide.to && around.to > wide.from;
    });
    if (hit.length > 0) {
      const first = hit[0]?.title ?? "";
      const more = hit.length - 1;
      if (whenBusy === "warn") words.push(say.overlaps(first, more));
      else {
        blocked = true;
        words.push(say.noRoom(first, more));
      }
    }
  }
  if (hours && !(item && isAllDay(item))) {
    const outside = eachDay(toDay(span.from, timeZone), toDay(span.to - 1, timeZone)).some((day) =>
      closedSpans(
        hours,
        day,
        Math.max(span.from, atHour(day, 0, timeZone)),
        Math.min(span.to, atHour(day, 24, timeZone)),
        timeZone,
      ).some((closed) => closed.to - closed.from >= MINUTE),
    );
    if (outside) words.push(say.outsideHours);
  }
  return { words, blocked, pushed: blocked ? [] : pushed };
}
