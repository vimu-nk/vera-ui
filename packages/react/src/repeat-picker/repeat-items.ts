import { daysBetween } from "../lib/time";
import { daysOf, isAllDay, type ScheduleItem, spanOf } from "../schedule/items";
import { addDays, shiftDays } from "../schedule/time-scale";
import { type RepeatRule, repeatDays } from "./repeat";

/**
 * Writes something that repeats as the items of a period, ready for a calendar or a schedule.
 * Each keeps its time of day when the clocks change. Their ids end in the day: "standup@2026-12-28".
 */
export function repeatItems<Item extends ScheduleItem>(
  item: Item,
  rule: RepeatRule,
  { from, to, timeZone }: { from: string; to: string; timeZone?: string },
): Item[] {
  const { first, last } = daysOf(item, timeZone);
  const span = spanOf(item, timeZone);
  const long = daysBetween(first, last);
  return repeatDays(rule, first, { from: addDays(from, -long), to }).map((day) => {
    const by = daysBetween(first, day);
    return {
      ...item,
      id: `${item.id}@${day}`,
      start: isAllDay(item) ? day : new Date(shiftDays(span.from, by, timeZone)),
      end: isAllDay(item) ? addDays(day, long) : new Date(shiftDays(span.to, by, timeZone)),
    };
  });
}
