import {
  type Alert,
  type Floor,
  type FloorBooking,
  type FloorPlace,
  type GanttTask,
  type OrgPerson,
  type ScheduleChange,
  type ScheduleItem,
  type ScheduleResource,
  toInstant,
  type UnplannedItem,
  type WorkingWeek,
} from "@vera-ui/react";
import { faces } from "./pictures";

/** Every plan here follows the clock of one place, whoever looks at it. */
export const ZONE = "America/New_York";

const DAY = 86_400_000;
/** Today in that place, as a plain day: "2026-12-23". */
export const TODAY = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(new Date());
const from = (start: string, by: number) =>
  new Date(Date.parse(start) + by * DAY).toISOString().slice(0, 10);
/** The day that many days from today. */
export const day = (by: number): string => from(TODAY, by);
const MONDAY = day(-((new Date(TODAY).getUTCDay() + 6) % 7));
/** The day that many days from Monday of this week. */
export const weekday = (by: number): string => from(MONDAY, by);

/** A moment on the clock of that place: `at(TODAY, 9.5)` is today at 9:30 AM. */
export const at = (on: string, hours: number): Date => {
  const two = (n: number) => String(n).padStart(2, "0");
  return toInstant(on, `${two(Math.floor(hours))}:${two(Math.round((hours % 1) * 60))}`, ZONE);
};

/** Puts what somebody moved into the list. Your app would save it as well. */
export const applyMoves = (
  items: readonly ScheduleItem[],
  changes: readonly ScheduleChange[],
): ScheduleItem[] =>
  items.map((item) => {
    const move = changes.find((change) => change.item.id === item.id);
    return move ? { ...item, start: move.start, end: move.end, resource: move.resource } : item;
  });

const open = [
  { from: "08:00", to: "12:00" },
  { from: "13:00", to: "17:00" },
];
/** Open all week, so the examples also make sense on a Sunday. */
export const hours: WorkingWeek = {
  days: { 0: open, 1: open, 2: open, 3: open, 4: open, 5: open, 6: open },
};

/** A workshop for vans, with four bays. */
export const bays: ScheduleResource[] = [
  { id: "1", name: "Bay 1", description: "Two-post lift" },
  { id: "2", name: "Bay 2", description: "Two-post lift" },
  { id: "3", name: "Bay 3", description: "Wheel alignment" },
  { id: "4", name: "Bay 4", description: "Inspection pit" },
];
const job = (
  id: string,
  title: string,
  note: string,
  resource: string,
  start: number,
  end: number,
  more: Partial<ScheduleItem> = {},
  on = TODAY,
): ScheduleItem => ({ id, title, note, resource, start: at(on, start), end: at(on, end), ...more });
export const jobs: ScheduleItem[] = [
  job("j1", "Full Service", "GFH-4070", "1", 8, 10.5, { color: "teal", state: "actual" }),
  job("j2", "Brake Check", "TAH-4573", "1", 11, 12),
  job("j3", "Gearbox Repair", "GMX-9974", "2", 8.5, 12, {
    color: "purple",
    state: "actual",
    planned: { start: at(TODAY, 8), end: at(TODAY, 11) },
  }),
  job("j4", "Battery Swap", "HAT-5124", "2", 13, 14),
  job("j5", "Tire Change", "LLO-6724", "3", 10, 11.5),
  job("j6", "Yearly Inspection", "OJJ-4271", "4", 8, 12, { color: "orange", locked: true }),
  job("j7", "Clutch Repair", "TUA-5125", "4", 13, 16.5, { color: "purple" }),
  job("k1", "Full Service", "HJM-6172", "1", 8, 10.5, { color: "teal" }, day(1)),
  job("k2", "Engine Check", "NXM-5972", "2", 9, 12, { color: "purple" }, day(1)),
  job("k3", "Oil Change", "TKP-9375", "3", 10, 11, {}, day(-1)),
];
export const waiting: UnplannedItem[] = [
  { id: "w1", title: "Replace Front Tires", note: "HBV-2625", minutes: 90, due: TODAY },
  { id: "w2", title: "Air Conditioning Repair", note: "RWY-9022", minutes: 150, color: "purple" },
  { id: "w3", title: "Headlight Adjustment", note: "OLV-9373", minutes: 30 },
];

/** What happens at Vera Works this week. */
export const events: ScheduleItem[] = [
  { id: "e1", title: "Payroll Review", note: "Room 4", start: at(TODAY, 14), end: at(TODAY, 15) },
  {
    id: "e2",
    title: "Interview, Driver",
    note: "Theresa Johnson",
    start: at(TODAY, 11),
    end: at(TODAY, 12),
    color: "purple",
  },
  {
    id: "e3",
    title: "Safety Training",
    note: "Hall A, 24 people",
    start: at(day(1), 9),
    end: at(day(1), 12),
    color: "teal",
  },
  {
    id: "e4",
    title: "Supplier Visit",
    note: "Lansdowne Traders",
    start: at(day(1), 13.5),
    end: at(day(1), 15),
  },
  { id: "e5", title: "Stock Count", start: day(2), end: day(4), color: "orange" },
  { id: "e6", title: "Tom on Leave", start: day(-2), end: day(-1), color: "gray" },
  { id: "e7", title: "Fire Drill", start: at(day(-1), 10), end: at(day(-1), 10.5) },
  // Weeks before and after, so a month never looks empty, whatever day it is.
  { id: "e8", title: "Team Meeting", start: at(day(-16), 9), end: at(day(-16), 10) },
  {
    id: "e9",
    title: "Open House",
    start: at(day(-11), 10),
    end: at(day(-11), 15),
    color: "teal",
  },
  { id: "e10", title: "Fleet Inspection", start: day(-10), end: day(-8), color: "orange" },
  { id: "e11", title: "Payroll Review", start: at(day(-7), 14), end: at(day(-7), 15) },
  { id: "e12", title: "Payroll Review", start: at(day(7), 14), end: at(day(7), 15) },
  {
    id: "e13",
    title: "Interview, Picker",
    start: at(day(8), 11),
    end: at(day(8), 12),
    color: "purple",
  },
  { id: "e14", title: "System Update", start: day(10), end: day(12), color: "purple" },
  { id: "e15", title: "Team Meeting", start: at(day(15), 9), end: at(day(15), 10) },
  {
    id: "e16",
    title: "Safety Training",
    start: at(day(18), 9),
    end: at(day(18), 12),
    color: "teal",
  },
];

const nicole = { name: "Nicole Parker", image: faces.nicole };
const grace = { name: "Grace Oakley", image: faces.grace };
const kevin = { name: "Kevin Mason" };
/** A new payroll system: two weeks in, and a little late. */
export const project: GanttTask[] = [
  { id: "prepare", title: "Prepare" },
  {
    id: "rules",
    title: "Collect Pay Rules",
    parent: "prepare",
    start: weekday(-14),
    end: weekday(-8),
    progress: 100,
    owner: nicole,
    planned: { start: weekday(-14), end: weekday(-10) },
  },
  {
    id: "signed",
    title: "Rules Signed Off",
    parent: "prepare",
    milestone: true,
    start: weekday(-7),
    progress: 100,
    after: ["rules"],
  },
  { id: "build", title: "Build" },
  {
    id: "setup",
    title: "Set Up Pay Rules",
    parent: "build",
    start: weekday(-6),
    end: weekday(4),
    progress: 60,
    owner: kevin,
    after: ["signed"],
    color: "teal",
  },
  {
    id: "import",
    title: "Import Employees",
    parent: "build",
    start: weekday(-3),
    end: weekday(1),
    progress: 90,
    owner: grace,
    color: "teal",
  },
  { id: "launch", title: "Go Live" },
  {
    id: "test",
    title: "Two Pay Runs Side by Side",
    parent: "launch",
    start: weekday(7),
    end: weekday(17),
    owner: nicole,
    after: ["setup", "import"],
    color: "purple",
  },
  {
    id: "off",
    title: "Old System Off",
    parent: "launch",
    milestone: true,
    start: weekday(18),
    after: ["test"],
  },
];

const person = (
  id: string,
  name: string | undefined,
  role: string,
  manager?: string,
  more: Partial<OrgPerson> = {},
): OrgPerson => ({ id, name, role, manager, ...more });
export const company: OrgPerson[] = [
  person("md", "Helen Marsh", "Managing Director"),
  person("fin", "Roger Bennett", "Finance Director", "md"),
  person("ops", "Isabel Shaw", "Operations Director", "md"),
  person("hr", "Grace Oakley", "HR and Systems Manager", "md", { image: faces.grace }),
  person("pay", "Nicole Parker", "Payroll Officer", "fin", { image: faces.nicole }),
  person("ana", "Arthur Reed", "Finance Analyst", "fin", {
    image: faces.arthur,
    alsoReportsTo: ["ops"],
  }),
  person("acc", undefined, "Accountant", "fin", { note: "Interviews this week" }),
  person("ware", "Tom Beckett", "Warehouse Manager", "ops", { image: faces.tom }),
  person("fleet", "Diana Holt", "Fleet Manager", "ops"),
  person("drv", "Scott Foster", "Driver", "fleet", { image: faces.scott }),
  person("drv2", "Craig Allen", "Driver", "fleet"),
  person("pick", "Kevin Mason", "Picker", "ware"),
  person("train", "Megan Ingram", "Training Lead", "hr"),
];

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);
export const alerts = (): Alert[] => [
  {
    id: "cold",
    title: "Cold Store Too Warm",
    severity: "critical",
    value: "14.2 °C",
    reason: "Above 8 °C for 12 minutes.",
    source: "Cold Store 2",
    at: ago(12),
    related: "power",
  },
  {
    id: "power",
    title: "Power Lost",
    severity: "high",
    reason: "Line B is off, and the generator did not start.",
    source: "Building B",
    at: ago(14),
    related: "power",
  },
  {
    id: "tire",
    title: "Tire Pressure Low",
    severity: "high",
    value: "5.1 bar",
    reason: "Rear left is under 6 bar.",
    source: "UTT-6173",
    at: ago(31),
    takenBy: { id: "tom", name: "Tom Beckett", image: faces.tom },
  },
  {
    id: "gate",
    title: "Gate Left Open",
    severity: "medium",
    reason: "Open for 18 minutes with nobody there.",
    source: "Gate 3",
    at: ago(18),
  },
];

const desk = (n: number, x: number, y: number): FloorPlace => ({
  id: `d${n}`,
  name: `D${n}`,
  kind: "Desk",
  x,
  y,
  width: 56,
  height: 32,
});
/** A small office: two meeting rooms, twelve desks and a phone booth. */
export const office: Floor & { places: FloorPlace[] } = {
  id: "second",
  name: "Second Floor",
  width: 640,
  height: 340,
  walls: [
    [
      [280, 338],
      [2, 338],
      [2, 2],
      [638, 2],
      [638, 338],
      [360, 338],
    ],
    [
      [2, 130],
      [140, 130],
    ],
    [
      [190, 130],
      [240, 130],
      [240, 2],
    ],
    [
      [430, 2],
      [430, 130],
      [520, 130],
    ],
    [
      [570, 130],
      [638, 130],
    ],
  ],
  labels: [
    { text: "Entrance", x: 320, y: 326 },
    { text: "Kitchen", x: 335, y: 40 },
  ],
  places: [
    {
      id: "albany",
      name: "Albany",
      kind: "Meeting Room",
      seats: 8,
      note: "Screen and camera for calls",
      x: 20,
      y: 20,
      width: 200,
      height: 92,
    },
    {
      id: "raleigh",
      name: "Raleigh",
      kind: "Meeting Room",
      seats: 4,
      x: 450,
      y: 20,
      width: 170,
      height: 92,
    },
    ...[0, 1, 2, 3, 4, 5].map((i) => desk(i + 1, 40 + i * 62, 190)),
    ...[0, 1, 2, 3, 4, 5].map((i) => desk(i + 7, 40 + i * 62, 226)),
    {
      id: "phone",
      name: "Phone Booth",
      kind: "Phone Booth",
      seats: 1,
      x: 530,
      y: 220,
      width: 88,
      height: 60,
    },
  ],
};
const booking = (place: string, start: number, end: number, title: string): FloorBooking => ({
  id: `${place}-${start}`,
  place,
  start: at(TODAY, start),
  end: at(TODAY, end),
  title,
});
export const bookings: FloorBooking[] = [
  booking("albany", 9, 11.5, "Payroll Review"),
  booking("raleigh", 13, 15, "Interview"),
  booking("d1", 8, 17, "Tom Beckett"),
  booking("d4", 8, 17, "Isabel Shaw"),
  booking("d5", 9, 12, "Kevin Mason"),
  booking("d8", 8, 17, "Megan Ingram"),
  booking("d11", 13, 17, "Roger Bennett"),
  { ...booking("d9", 9, 17, "You"), mine: true },
];
