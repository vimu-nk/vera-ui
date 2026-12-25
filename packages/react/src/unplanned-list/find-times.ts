import { toDay } from "../lib/time";
import type { ScheduleItem, SchedulePlace } from "../schedule/items";
import { judge, type PlaceCheck } from "../schedule/judge";
import { addDays, atHour, MINUTE, snapTo } from "../schedule/time-scale";
import type { WorkingWeek } from "../working-hours/hours";

export interface FindTimesOptions<Item extends ScheduleItem> {
  /** How long it takes. */
  minutes: number;
  items: readonly Item[];
  /** The rows it may go on, each with hours of its own if it has some. */
  resources: readonly { id: string; hours?: WorkingWeek }[];
  /** Nothing starts before this. */
  from: Date | number;
  /** How many days to look through. @default 7 */
  days?: number;
  /** The hours of a day to look in. @default [8, 18] */
  hours?: readonly [number, number];
  /** When you are open. Closed hours are never offered. */
  workingHours?: WorkingWeek;
  timeZone?: string;
  /** Your own rules, the same as on the schedule. */
  check?: PlaceCheck<Item>;
  /** How many places to find. @default 4 */
  limit?: number;
  /** Minutes between starts. @default 15 */
  step?: number;
}

/**
 * The first free places for something, one for each row, soonest first. It keeps to working
 * hours and to your own rules. Apps with a planner of their own can offer its answers instead.
 */
export function findTimes<Item extends ScheduleItem>({
  minutes,
  items,
  resources,
  from,
  days = 7,
  hours = [8, 18],
  workingHours,
  timeZone,
  check,
  limit = 4,
  step = 15,
}: FindTimesOptions<Item>): SchedulePlace[] {
  const start = snapTo(Number(from) + (step * MINUTE) / 2 - 1, step, timeZone);
  const first = toDay(start, timeZone);
  const found: { at: number; resource: string }[] = [];
  for (const resource of resources) {
    const others = items.filter((item) => item.resource === resource.id);
    search: for (let i = 0; i < days; i += 1) {
      const day = addDays(first, i);
      const last = atHour(day, hours[1], timeZone) - minutes * MINUTE;
      for (
        let at = Math.max(start, atHour(day, hours[0], timeZone));
        at <= last;
        at += step * MINUTE
      ) {
        const verdict = judge<Item>({
          item: null,
          span: { from: at, to: at + minutes * MINUTE },
          resource: resource.id,
          others,
          whenBusy: "block",
          check,
          hours: resource.hours ?? workingHours,
          timeZone,
        });
        if (verdict.words.length > 0) continue;
        found.push({ at, resource: resource.id });
        break search;
      }
    }
  }
  return found
    .sort((a, b) => a.at - b.at)
    .slice(0, limit)
    .map(({ at, resource }) => ({
      start: new Date(at),
      end: new Date(at + minutes * MINUTE),
      resource,
    }));
}
