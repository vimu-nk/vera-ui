import type {
  CallTime,
  DepotBalance,
  JourneyStep,
  Port,
  PortCall,
  ProfileBay,
  QuayCrane,
  ReeferReading,
  SailingSpace,
  StowedContainer,
  TrackingStep,
  VesselLeg,
  VesselStructure,
  YardBlockInfo,
  YardLandmark,
} from "@vera-ui/shipping";

/** Made-up numbers that stay the same on every visit. */
function dice(seed: number) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}
const from = <T>(list: readonly T[], at: number) => list[Math.floor(at * list.length)] as T;

/** A container number with its real check digit, as ISO 6346 works it out. */
export function containerNumber(serial: number): string {
  const digits = String(serial).padStart(6, "0");
  const letters = "0123456789A?BCDEFGHIJK?LMNOPQRSTU?VWXYZ";
  const sum = [...`VERU${digits}`].reduce(
    (total, each, i) => total + letters.indexOf(each) * 2 ** i,
    0,
  );
  return `VERU ${digits} ${(sum % 11) % 10}`;
}

export const NOW = "2026-12-22T09:30:00Z";

export const ports: readonly Port[] = [
  { code: "USOAK", name: "Oakland" },
  { code: "USLAX", name: "Los Angeles" },
  { code: "USSAV", name: "Savannah" },
  { code: "USNYC", name: "New York" },
];

const moment = (planned: string, more: Omit<CallTime, "planned"> = {}): CallTime => ({
  planned,
  ...more,
});

export const rotation: readonly PortCall[] = [
  {
    code: "USSEA",
    name: "Seattle",
    timeZone: "America/Los_Angeles",
    terminal: "Terminal 18",
    arrive: moment("2026-12-08T22:00:00Z", { actual: "2026-12-08T23:10:00Z" }),
    depart: moment("2026-12-10T06:00:00Z", { actual: "2026-12-10T07:00:00Z" }),
  },
  {
    code: "USTIW",
    name: "Tacoma",
    timeZone: "America/Los_Angeles",
    arrive: moment("2026-12-10T20:00:00Z"),
    depart: moment("2026-12-11T16:00:00Z"),
    skipped: true,
    reason: "Port closed by fog",
  },
  {
    code: "USOAK",
    name: "Oakland",
    timeZone: "America/Los_Angeles",
    terminal: "Outer Harbor 5",
    arrive: moment("2026-12-16T10:00:00Z", { actual: "2026-12-16T21:00:00Z" }),
    depart: moment("2026-12-17T14:00:00Z", { actual: "2026-12-18T05:00:00Z" }),
    reason: "Berth congestion",
  },
  {
    code: "USLAX",
    name: "Los Angeles",
    timeZone: "America/Los_Angeles",
    terminal: "South Terminal",
    arrive: moment("2026-12-21T06:00:00Z", { actual: "2026-12-21T20:00:00Z" }),
    depart: moment("2026-12-22T04:00:00Z", { expected: "2026-12-22T18:00:00Z" }),
  },
  {
    code: "USSAV",
    name: "Savannah",
    timeZone: "America/New_York",
    arrive: moment("2027-01-07T04:00:00Z", { expected: "2027-01-08T10:00:00Z" }),
    depart: moment("2027-01-08T20:00:00Z", { expected: "2027-01-09T22:00:00Z" }),
    reason: "Slow steaming to save fuel",
  },
  {
    code: "USNYC",
    name: "New York",
    timeZone: "America/New_York",
    arrive: moment("2027-01-10T05:00:00Z", { expected: "2027-01-10T18:00:00Z" }),
    depart: moment("2027-01-11T18:00:00Z", { expected: "2027-01-12T04:00:00Z" }),
  },
];

const TYPES = ["22G1", "42G1", "45G1", "45G1", "42G1", "45R1", "42U1", "42P1"] as const;
export const deck = { rows: 13, tiers: 6 };
export const hold = { rows: [7, 9, 11, 11, 11, 11, 11] };
/** How wide and deep a bay is: the hull narrows toward the bow. */
export function bayShape(bay: number) {
  const n = Math.max(0, Math.ceil((14 - bay) / 4));
  return {
    deck: { rows: deck.rows - n * 2, tiers: n > 1 ? 4 : deck.tiers },
    hold: {
      rows: hold.rows.slice(n).map((_, t) => Math.min(11 - n * 2, 7 - n * 2 + t * 2)),
      firstTier: 2 + n * 2,
    },
  };
}
/** Row numbers on a vessel: 00 in the middle, odd to starboard, even to port. */
const rows = (count: number) => [
  ...(count % 2 ? [0] : []),
  ...Array.from({ length: Math.floor(count / 2) * 2 }, (_, i) => i + 1),
];
const two = (value: number) => String(value).padStart(2, "0");

/** One 40 ft bay of the vessel, never the same twice, always the same again. */
export function bayContainers(bay: number): StowedContainer[] {
  const roll = dice(bay * 7919);
  const { deck, hold } = bayShape(bay);
  const list: StowedContainer[] = [];
  const stow = (row: number, tier: number, low: number) => {
    // Ports are stowed in blocks, so whole stacks come off together.
    const port = ports[(Math.floor(row / 4) + (low > 0.5 ? 1 : 0) + bay) % 4] as Port;
    const iso = tier >= 82 && row > 10 ? "45R1" : from(TYPES.slice(1, 5), roll());
    const special = roll();
    const base = {
      port: port.code,
      move:
        port.code === "USLAX"
          ? ("discharge" as const)
          : special > 0.93
            ? ("restow" as const)
            : low > 0.72 && special > 0.4
              ? ("load" as const)
              : ("stay" as const),
      ...(special < 0.025 ? { dangerous: from(["3", "8", "2.1", "9"], roll()) } : {}),
    };
    const weight = Math.round((29 - low * 20 + (roll() - 0.5) * 8) * 10) / 10;
    if (tier < 6 && row % 5 === 1) {
      // Two 20 ft containers share the slot, one in each odd bay.
      for (const half of [bay - 1, bay + 1])
        list.push({
          ...base,
          position: `${String(half).padStart(3, "0")}${two(row)}${two(tier)}`,
          number: containerNumber(Math.floor(roll() * 999_999)),
          iso: "22G1",
          weight: Math.min(24, Math.max(4, weight * 0.8)),
        });
      return;
    }
    list.push({
      ...base,
      position: `${String(bay).padStart(3, "0")}${two(row)}${two(tier)}`,
      number: containerNumber(Math.floor(roll() * 999_999)),
      iso,
      weight: Math.max(4, weight),
    });
  };
  hold.rows.forEach((count, t) => {
    for (const row of rows(count))
      if (t < 6 || roll() > 0.2) stow(row, hold.firstTier + t * 2, t / hold.rows.length);
  });
  for (const row of rows(deck.rows)) {
    const high = (bay === 26 ? 1 : 3) + Math.floor(roll() * 3.4);
    for (let t = 0; t < Math.min(high, deck.tiers); t += 1) stow(row, 82 + t * 2, t / deck.tiers);
  }
  const top = list.findLast((each) => Number(each.position.slice(5)) >= 86);
  if (top) {
    top.oversize = true;
    top.iso = "42P1";
  }
  return list;
}

export const vesselBays: readonly ProfileBay[] = Array.from({ length: 20 }, (_, i) => {
  const roll = dice((i + 3) * 104729);
  const bay = 2 + i * 4;
  const bow = Math.min(1, 0.45 + i * 0.16);
  const load = (capacity: number, full: number) => {
    const shares = ports.map(() => 0.4 + roll());
    const sum = shares.reduce((a, b) => a + b, 0);
    return {
      capacity,
      loaded: Object.fromEntries(
        ports.map((port, p) => [
          port.code,
          Math.round((capacity * full * (shares[p] as number)) / sum),
        ]),
      ),
    };
  };
  const inHold = Math.round(196 * bow * (i > 17 ? 0.7 : 1));
  const onDeck = Math.round(208 * Math.min(1, 0.6 + i * 0.12));
  return {
    bay,
    hold: { ...load(inHold, 0.9 + roll() * 0.1), tiers: Math.min(7, 3 + i) },
    deck: { ...load(onDeck, i === 6 ? 0.38 : 0.62 + roll() * 0.34), tiers: i < 2 ? 4 : 6 },
  };
});
export const structures: readonly VesselStructure[] = [
  { after: 26, kind: "bridge" },
  { after: 62, kind: "funnel" },
];

export const capacity = { slots: 8200, weight: 98_000, plugs: 700 };
export const legs: readonly VesselLeg[] = [
  { from: "Seattle", to: "Oakland", used: { slots: 6480, weight: 71_200, plugs: 310 } },
  { from: "Oakland", to: "Los Angeles", used: { slots: 7160, weight: 84_500, plugs: 455 } },
  { from: "Los Angeles", to: "Savannah", used: { slots: 7390, weight: 95_600, plugs: 672 } },
  {
    from: "Savannah",
    to: "New York",
    used: { slots: 4120, weight: 57_900, plugs: 390 },
    capacity: { weight: 82_000 },
  },
  { from: "New York", to: "Seattle", used: { slots: 7870, weight: 48_300, plugs: 120 } },
];

const WEST = "America/Los_Angeles";
const EAST = "America/New_York";
/** One container on its way from Oakland to Savannah. */
export const tracking: readonly TrackingStep[] = [
  {
    title: "Empty Picked Up",
    place: "Oakland Depot",
    timeZone: WEST,
    planned: "2026-12-12T17:00:00Z",
    actual: "2026-12-12T17:20:00Z",
  },
  {
    title: "Gate In",
    place: "Oakland, Gate 3",
    timeZone: WEST,
    planned: "2026-12-14T22:00:00Z",
    actual: "2026-12-14T22:05:00Z",
  },
  {
    title: "Loaded",
    place: "Vera Horizon, 612W",
    timeZone: WEST,
    planned: "2026-12-16T20:40:00Z",
    actual: "2026-12-17T07:40:00Z",
  },
  {
    title: "Arrives",
    place: "Savannah",
    timeZone: EAST,
    planned: "2027-01-07T04:00:00Z",
    expected: "2027-01-07T18:00:00Z",
  },
  {
    title: "Discharged",
    place: "Savannah",
    timeZone: EAST,
    expected: "2027-01-08T07:00:00Z",
  },
  {
    title: "Ready for Pickup",
    place: "Savannah, Block C2",
    timeZone: EAST,
    expected: "2027-01-08T13:00:00Z",
  },
];

/** What is sold on the next two sailings, in TEU. */
export const space: readonly SailingSpace[] = [
  {
    id: "612W",
    name: "Vera Horizon, 612W",
    leaves: "2026-12-31T20:00:00Z",
    timeZone: WEST,
    shares: [
      { name: "Contract", sold: 520, room: 600 },
      { name: "Spot", sold: 240, room: 240 },
      { name: "Feeder", sold: 80, room: 160 },
    ],
  },
  {
    id: "614W",
    name: "Vera Meridian, 614W",
    leaves: "2027-01-06T20:00:00Z",
    timeZone: WEST,
    shares: [
      { name: "Contract", sold: 410, room: 600 },
      { name: "Spot", sold: 130, room: 240 },
      { name: "Feeder", sold: 175, room: 160 },
    ],
  },
];

export const journey: readonly JourneyStep[] = [
  { label: "Gate In", count: 1840, days: 4.5, planned: 4 },
  { label: "Loaded", count: 760, days: 2, planned: 2 },
  { label: "At Sea", count: 6230, days: 17, planned: 16, sea: true },
  { label: "Discharged", count: 2410, days: 6.5, planned: 4 },
  { label: "With Customer", count: 3120, days: 9, planned: 7 },
  { label: "Returned", count: 1290, days: 5, planned: 5 },
];

export const depots: readonly DepotBalance[] = [
  {
    name: "Los Angeles",
    balance: { "20 ft": -180, "40 ft": 60, "40 ft High Cube": -420, Reefer: 35 },
  },
  {
    name: "San Diego",
    balance: { "20 ft": 240, "40 ft": -45, "40 ft High Cube": -130, Reefer: -20 },
  },
  { name: "Oakland", balance: { "20 ft": 95, "40 ft": 130, "40 ft High Cube": 260, Reefer: 0 } },
  { name: "Houston", balance: { "20 ft": 310, "40 ft": 85, "40 ft High Cube": 540, Reefer: 90 } },
  {
    name: "Savannah",
    balance: { "20 ft": -75, "40 ft": 40, "40 ft High Cube": 380, Reefer: 145 },
  },
  { name: "Charleston", balance: { "20 ft": 60, "40 ft": -30, "40 ft High Cube": 25 } },
];

export const cranes: readonly QuayCrane[] = [
  { name: "QC 04", done: 312, total: 520, rate: 31.4 },
  { name: "QC 05", done: 286, total: 545, rate: 28.8 },
  { name: "QC 06", done: 178, total: 430, rate: 17.9, stopped: "Spreader fault" },
  { name: "QC 07", done: 301, total: 480, rate: 30.3 },
];

const CARGO = [
  { cargo: "Bananas", set: 13.5 },
  { cargo: "Frozen Tuna", set: -20 },
  { cargo: "Avocados", set: 5 },
  { cargo: "Prawns", set: -18 },
  { cargo: "Cut Flowers", set: 2 },
  { cargo: "Vaccines", set: 5 },
] as const;
const before = (minutes: number) => new Date(Date.parse(NOW) - minutes * 60_000);
export function reeferList(count: number, calm = false): ReeferReading[] {
  const roll = dice(4201);
  return Array.from({ length: count }, (_, i): ReeferReading => {
    const { cargo, set } = from(CARGO, roll());
    const luck = calm ? 0.5 : roll();
    // Most sit close to their set temperature. A few climb.
    const climb = luck < 0.05 ? 4.5 : luck < 0.13 ? 1.8 : 0;
    const history = Array.from(
      { length: 12 },
      (_, h) => Math.round((set + (roll() - 0.5) * 0.9 + (climb * h) / 12) * 10) / 10,
    );
    const actual = Math.round((set + (roll() - 0.5) * 0.7 + climb) * 10) / 10;
    return {
      number: containerNumber(Math.floor(roll() * 999_999)),
      set,
      cargo,
      history,
      actual: luck > 0.96 ? null : actual,
      ...(luck > 0.93 && luck <= 0.96 ? { power: false } : {}),
      ...(climb > 0 || luck > 0.93 ? { since: before(20 + ((i * 97) % 400)) } : {}),
      place: `Bay ${two(2 + (i % 20) * 4)}, Row ${two(i % 13)}`,
    };
  });
}
export const reefers: readonly ReeferReading[] = reeferList(15).map((reefer, i) =>
  i === 2
    ? {
        ...reefer,
        cargo: "Bananas",
        set: 13.5,
        actual: 18.2,
        history: [13.4, 13.6, 13.5, 13.9, 14.6, 15.2, 16.1, 16.8, 17.5],
        since: before(380),
      }
    : i === 5
      ? { ...reefer, power: false, since: before(12) }
      : i === 8
        ? { ...reefer, alarm: "Compressor Fault", since: before(40) }
        : i === 11
          ? { ...reefer, actual: null, since: before(65) }
          : reefer,
);

const stacks = (seed: number, bays: number, count: number, full: number, tiers = 5) => {
  const roll = dice(seed);
  return Array.from({ length: bays }, () =>
    Array.from({ length: count }, () =>
      Math.min(tiers, Math.max(0, Math.round(tiers * full + (roll() - 0.5) * 2.6))),
    ),
  );
};
const block = (
  name: string,
  x: number,
  y: number,
  full: number,
  kind: YardBlockInfo["kind"] = "dry",
  width = 26,
): YardBlockInfo => {
  const bays = Math.round(width / 1.3);
  const spots = stacks(name.charCodeAt(0) * 911 + name.charCodeAt(1) * 37, bays, 6, full);
  return {
    name,
    x,
    y,
    width,
    height: 8,
    kind,
    capacity: bays * 6 * 5,
    containers: spots.flat().reduce((sum, each) => sum + each, 0),
    stacks: spots,
    tiers: 5,
  };
};
export const yard: readonly YardBlockInfo[] = [
  block("A1", 4, 11, 0.94),
  block("A2", 33, 11, 0.71),
  block("A3", 62, 11, 0.58),
  block("B1", 4, 21, 0.82),
  block("B2", 33, 21, 0.9),
  block("B3", 62, 21, 0.44),
  block("C1", 4, 31, 0.36),
  block("C2", 33, 31, 0.63),
  block("R1", 62, 31, 0.76, "reefer"),
  block("E1", 4, 41, 0.52, "empty"),
  block("E2", 33, 41, 0.28, "empty"),
  block("D1", 62, 41, 0.3, "dangerous", 13),
];
export const landmarks: readonly YardLandmark[] = [
  { label: "Quay", kind: "water", x: 0, y: 0, width: 92, height: 8 },
  { label: "Vera Horizon", kind: "vessel", x: 10, y: 1.6, width: 58, height: 5 },
  { label: "Workshop", x: 78, y: 41, width: 10, height: 8 },
  { label: "Main Gate", kind: "road", x: 0, y: 51, width: 92, height: 4 },
];

/** Demurrage as many contracts have it: free days, then steps that get dearer. */
export const demurrage = {
  start: "2026-12-14",
  freeDays: 7,
  steps: [{ days: 5, rate: 60 }, { days: 5, rate: 110 }, { rate: 180 }],
} as const;
