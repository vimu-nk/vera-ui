import type { UnplannedItem } from "@vera-ui/react";
import type {
  BerthVessel,
  CraneJob,
  PlannedCrane,
  Quay,
  QuayClosure,
  Tide,
} from "@vera-ui/shipping";
import { at, day, TODAY, ZONE } from "../planning/data";

export { at, day, TODAY, ZONE };

/** A made-up terminal: 1,200 m of quay with four berths, the last one for feeders. */
export const quay: Quay = {
  length: 1200,
  bollards: 25,
  berths: [
    { id: "b1", name: "Berth 1", from: 0, to: 380, depth: 18 },
    { id: "b2", name: "Berth 2", from: 380, to: 740, depth: 18 },
    { id: "b3", name: "Berth 3", from: 740, to: 1000, depth: 16 },
    { id: "b4", name: "Berth 4", from: 1000, to: 1200, depth: 11.5 },
  ],
};

export const closures: readonly QuayClosure[] = [
  {
    id: "rail",
    from: 740,
    to: 900,
    start: at(day(1), 18),
    end: at(day(2), 6),
    label: "Crane Rail Repair",
  },
];

/** High water comes about 50 minutes later each day. */
export const tide: Tide = {
  channel: 14.2,
  levels: Array.from({ length: 60 }, (_, i) => ({
    at: new Date(at(day(-3), 1.5).getTime() + i * (6 * 60 + 12.5) * 60_000),
    height: i % 2 ? 0.4 : 2.2 + ((i * 7) % 5) / 10,
  })),
};

const vessel = (
  id: string,
  name: string,
  length: number,
  position: number | undefined,
  start: Date,
  hours: number,
  more: Partial<BerthVessel> = {},
): BerthVessel => ({
  id,
  name,
  length,
  position,
  start,
  end: new Date(start.getTime() + hours * 3_600_000),
  // What should have happened by now has happened.
  state: position !== undefined && start.getTime() <= Date.now() ? "actual" : "expected",
  ...more,
});

export const vessels: readonly BerthVessel[] = [
  vessel("horizon", "Vera Horizon", 335, 20, at(TODAY, 1.5), 27, {
    voyage: "612W",
    service: "Pacific Atlantic 2",
    draft: 14.1,
    draftOut: 14.6,
    cranes: 4,
    moves: 3420,
    planned: { start: at(day(-1), 20), end: at(day(0), 23), position: 20 },
  }),
  vessel("coral", "Vera Coral", 172, 1015, at(TODAY, 4), 11, {
    voyage: "088N",
    service: "Bay Feeder",
    draft: 8.4,
    side: "starboard",
    cranes: 1,
    moves: 410,
  }),
  vessel("meridian", "Vera Meridian", 294, 420, at(TODAY, 9), 20, {
    voyage: "204E",
    service: "California Express",
    draft: 13.2,
    cranes: 3,
    moves: 2150,
    planned: { start: at(TODAY, 6), end: at(day(1), 2), position: 420 },
  }),
  vessel("lagoon", "Vera Lagoon", 148, 760, at(TODAY, 13), 9, {
    voyage: "311S",
    service: "Island Feeder",
    draft: 7.8,
    side: "starboard",
    cranes: 1,
    moves: 280,
  }),
  vessel("summit", "Vera Summit", 366, 10, at(day(1), 9), 30, {
    voyage: "057W",
    service: "Pacific Atlantic 2",
    draft: 14.9,
    draftOut: 14.2,
    cranes: 5,
    moves: 4310,
  }),
  vessel("pearl", "Vera Pearl", 222, 745, at(day(1), 0.5), 15, {
    voyage: "142E",
    service: "West Coast Loop",
    draft: 11.6,
    cranes: 2,
    moves: 1180,
  }),
  vessel("monsoon", "Vera Monsoon", 182, 1008, at(day(1), 6), 13, {
    voyage: "019N",
    service: "Bay Feeder",
    draft: 9.1,
    cranes: 1,
    moves: 520,
    side: "starboard",
  }),
  vessel("tide", "Vera Tide", 260, 440, at(day(1), 12), 18, {
    voyage: "330W",
    service: "California Express",
    draft: 12.7,
    cranes: 3,
    moves: 1760,
  }),
];

/** On their way, without a berth yet. */
export const arriving: readonly BerthVessel[] = [
  vessel("breeze", "Vera Breeze", 199, undefined, at(day(1), 4), 14, {
    voyage: "076E",
    service: "West Coast Loop",
    draft: 10.4,
    cranes: 2,
    moves: 960,
  }),
  vessel("lotus", "Vera Lotus", 300, undefined, at(day(2), 2), 22, {
    voyage: "118W",
    service: "Pacific Atlantic 2",
    draft: 13.8,
    cranes: 4,
    moves: 2680,
  }),
  vessel("dune", "Vera Dune", 140, undefined, at(day(2), 8), 8, {
    voyage: "512S",
    service: "Island Feeder",
    draft: 7.1,
    side: "starboard",
    cranes: 1,
    moves: 240,
  }),
];

/** The same vessels as things to plan, for an Unplanned List. */
export const asWork = (vessel: BerthVessel): UnplannedItem => ({
  id: vessel.id,
  title: vessel.name,
  note: `${vessel.length} m, ${vessel.draft} m deep`,
  minutes: (Number(vessel.end) - Number(vessel.start)) / 60_000,
  due: new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(vessel.start as Date),
});

export const planBays = [2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54] as const;
export const planCranes: readonly PlannedCrane[] = [
  { id: "qc4", name: "QC 04" },
  { id: "qc5", name: "QC 05" },
  { id: "qc6", name: "QC 06" },
  { id: "qc7", name: "QC 07" },
];
/** Vera Horizon came alongside at 1:30 AM and should leave at 4:30 AM tomorrow. */
export const leaves = at(day(1), 4.5);
const START = at(TODAY, 2.5).getTime();
/** A crane goes from bay to bay: [bay, hours, moves, work]. */
const shifts: Record<string, readonly (readonly [number, number, number, string])[]> = {
  qc4: [
    [2, 3.5, 98, "Unload Deck"],
    [6, 5, 146, "Unload Hold"],
    [2, 4.5, 131, "Unload Deck"],
    [6, 6, 172, "Load Hold"],
    [10, 4, 110, "Load Deck"],
  ],
  qc5: [
    [18, 6, 178, "Unload Deck"],
    [14, 5.5, 160, "Unload Hold"],
    [22, 6, 169, "Load Hold"],
    [18, 6, 174, "Load Deck"],
  ],
  qc6: [
    [30, 7, 204, "Unload Hold"],
    [26, 4, 118, "Unload Deck"],
    [34, 7.5, 212, "Load Hold"],
    [30, 5, 141, "Load Deck"],
  ],
  qc7: [
    [42, 5, 144, "Unload Deck"],
    [46, 6, 171, "Unload Hold"],
    [50, 4, 112, "Unload Deck"],
    [54, 3.5, 96, "Load Deck"],
    [46, 5, 139, "Load Hold"],
  ],
};
const jobsOf = (work: typeof shifts, begin: number): readonly CraneJob[] =>
  Object.entries(work).flatMap(([crane, list]) => {
    let from = begin;
    return list.map(([bay, hours, moves, work], i): CraneJob => {
      const start = new Date(from);
      const end = new Date(from + hours * 3_600_000);
      const planned = { start, end, bay };
      from = end.getTime() + 15 * 60_000;
      // QC 07 stood still for an hour in the morning, so the rest of its day moved along.
      const late = crane === "qc7" && i > 0 ? 3_600_000 : 0;
      const begins = new Date(start.getTime() + late);
      const ends = new Date(end.getTime() + late);
      const now = Date.now();
      const share = (now - begins.getTime()) / (ends.getTime() - begins.getTime());
      return {
        id: `${crane}-${i}`,
        crane,
        bay,
        start: begins,
        end: ends,
        moves,
        work,
        ...(late ? { planned } : {}),
        ...(share > 0
          ? { state: "actual" as const, done: Math.min(moves, Math.round(moves * share)) }
          : {}),
      };
    });
  });
export const craneJobs = jobsOf(shifts, START);
/** Vera Meridian came alongside at 9:00 AM, with three cranes. */
export const meridianCranes: readonly PlannedCrane[] = [
  { id: "qc8", name: "QC 08" },
  { id: "qc9", name: "QC 09" },
  { id: "qc10", name: "QC 10" },
];
export const meridianJobs = jobsOf(
  {
    qc8: [
      [2, 4, 120, "Unload Deck"],
      [10, 5, 148, "Unload Hold"],
      [6, 6, 171, "Load Hold"],
    ],
    qc9: [
      [22, 5.5, 160, "Unload Deck"],
      [18, 4, 118, "Unload Hold"],
      [22, 5, 146, "Load Deck"],
    ],
    qc10: [
      [34, 4.5, 131, "Unload Deck"],
      [42, 6, 177, "Unload Hold"],
      [38, 4.5, 133, "Load Hold"],
    ],
  },
  at(TODAY, 10).getTime(),
);

/** Every job tomorrow, for examples that need work that has not started. */
export const craneJobsTomorrow: readonly CraneJob[] = craneJobs.map((job) => ({
  ...job,
  start: new Date(Number(job.start) + 86_400_000),
  end: new Date(Number(job.end) + 86_400_000),
  planned: undefined,
  state: "expected",
  done: undefined,
}));
