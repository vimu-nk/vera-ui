import type { CallTime, Sailing, SailingCall, ServiceStop } from "@vera-ui/shipping";
import { NOW } from "./voyage";

export { NOW };

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** A made-up weekly service. `day` counts from the first port, `stay` is hours alongside. */
const route = [
  { code: "USSEA", name: "Seattle", timeZone: "America/Los_Angeles", day: 0, stay: 32 },
  { code: "USTIW", name: "Tacoma", timeZone: "America/Los_Angeles", day: 2, stay: 20 },
  { code: "USOAK", name: "Oakland", timeZone: "America/Los_Angeles", day: 7.5, stay: 28 },
  { code: "USLAX", name: "Los Angeles", timeZone: "America/Los_Angeles", day: 12.375, stay: 22 },
  { code: "USSAV", name: "Savannah", timeZone: "America/New_York", day: 29, stay: 40 },
  { code: "USNYC", name: "New York", timeZone: "America/New_York", day: 32, stay: 37 },
  { code: "USORF", name: "Norfolk", timeZone: "America/New_York", day: 35, stay: 24 },
] as const;

export const stops: readonly ServiceStop[] = route.map(({ code, name, timeZone }) => ({
  code,
  name,
  timeZone,
}));

const now = Date.parse(NOW);
/** The first vessel left Seattle on this day. */
const start = Date.parse("2026-11-24T14:00:00Z");

type Change = Partial<SailingCall> | null;

/** Calls of one voyage: `late` hours for each port, and what is different about it. */
function voyage(week: number, late: readonly number[], changes: Record<string, Change> = {}) {
  return route.flatMap((port, i): SailingCall[] => {
    const change = changes[port.code];
    if (change === null) return [];
    const planned = start + week * 7 * DAY + port.day * DAY;
    const behind = (late[i] ?? late.at(-1) ?? 0) * HOUR;
    const time = (plan: number, moved: number): CallTime => ({
      planned: new Date(plan),
      ...(plan + moved <= now
        ? { actual: new Date(plan + moved) }
        : moved && { expected: new Date(plan + moved) }),
    });
    return [
      {
        code: port.code,
        name: port.name,
        timeZone: port.timeZone,
        arrive: time(planned, behind),
        depart: time(planned + port.stay * HOUR, behind),
        ...change,
      },
    ];
  });
}

const extra: SailingCall = {
  code: "USSAN",
  name: "San Diego",
  timeZone: "America/Los_Angeles",
  change: "extra",
  reason: "Empty containers needed",
  arrive: { planned: new Date(start + 14 * DAY + 14.625 * DAY) },
  depart: { planned: new Date(start + 14 * DAY + 15.25 * DAY) },
};

export const sailings: readonly Sailing[] = [
  { id: "s1", vessel: "Vera Aurora", voyage: "610W", calls: voyage(0, [0, 1, 1, 0, 0]) },
  {
    id: "s2",
    vessel: "Vera Horizon",
    voyage: "612W",
    calls: voyage(1, [1, 0, 11, 14, 30, 13], {
      USTIW: { skipped: true, reason: "Port closed by fog" },
      USOAK: { reason: "Berth congestion" },
      USSAV: { reason: "Slower to save fuel" },
    }),
  },
  {
    id: "s3",
    vessel: "Vera Meridian",
    voyage: "614W",
    calls: voyage(2, [0, 1, 1]).flatMap((call) => (call.code === "USLAX" ? [call, extra] : [call])),
  },
  {
    id: "s4",
    vessel: "Vera Summit",
    voyage: "616W",
    calls: voyage(3, [0, 5, 5, 3, 0]),
  },
  {
    id: "s5",
    vessel: "Vera Lotus",
    voyage: "618W",
    canceled: "Low demand after the holidays",
    calls: voyage(4, [0]),
  },
  {
    id: "s6",
    vessel: "Vera Tide",
    voyage: "620W",
    calls: voyage(5, [0], { USSEA: null, USTIW: null, USOAK: { change: "joins" } }),
  },
  {
    id: "s7",
    vessel: "Vera Pearl",
    voyage: "622W",
    calls: voyage(6, [0], { USNYC: { change: "leaves" }, USORF: null }),
  },
];
