import { addDays, atHour, MINUTE, type ScaleDay, type TimeScale, toDay } from "@vera-ui/react/kit";

const HOUR = 60 * MINUTE;
/** The first day needs room for its own name. */
const FIRST = 110;

/** A ruler for one stay or one voyage: from one hour to another, instead of whole days. */
export function spanScale(
  start: number,
  end: number,
  room: number,
  perHour: number,
  timeZone?: string,
): TimeScale {
  const to = Math.ceil(end / HOUR) * HOUR;
  let from = Math.floor(start / HOUR) * HOUR;
  const width = Math.max(room, ((to - from) / HOUR) * perHour, 1);
  const day = toDay(from, timeZone);
  const midnight = atHour(addDays(day, 1), 0, timeZone);
  const each = width / (to - from);
  if (midnight < to && (midnight - from) * each < FIRST)
    from = Math.max(atHour(day, 0, timeZone), Math.floor((midnight - FIRST / each) / HOUR) * HOUR);
  const per = width / (to - from);
  const days: ScaleDay[] = [];
  for (let at = day; atHour(at, 0, timeZone) < to; at = addDays(at, 1)) {
    const a = Math.max(from, atHour(at, 0, timeZone));
    const b = Math.min(to, atHour(at, 24, timeZone));
    days.push({ day: at, from: a, to: b, x: (a - from) * per, width: (b - a) * per });
  }
  return {
    days,
    from,
    to,
    width,
    timeZone,
    x: (at) => Math.max(0, Math.min(width, (at - from) * per)),
    at: (x) => from + Math.max(0, Math.min(width, x)) / per,
    shows: (a, b) => a < to && b > from,
  };
}
