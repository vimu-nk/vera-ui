// One made-up group of companies on the map: its sites, its vans and one morning on the road.

import {
  Buildings,
  Factory,
  FirstAidKit,
  GraduationCap,
  Truck,
  Warehouse,
} from "@phosphor-icons/react";
import {
  type JourneyPoint,
  type JourneyStop,
  kmBetween,
  type LngLat,
  type LocationMatch,
  type MapArea,
  type MapKind,
  type MapName,
  type MapPlace,
  type MapRoute,
} from "@vera-ui/maps";

export const towns: MapName[] = [
  { text: "New York", at: [-74.006, 40.713] },
  { text: "Albany", at: [-73.756, 42.653] },
  { text: "Baltimore", at: [-76.612, 39.29] },
  { text: "Portland", at: [-70.257, 43.661] },
  { text: "Buffalo", at: [-78.878, 42.886] },
  { text: "Providence", at: [-71.413, 41.824] },
  { text: "Pittsburgh", at: [-79.996, 40.441] },
  { text: "Washington", at: [-77.037, 38.907] },
  { text: "Augusta", at: [-69.78, 44.311] },
  { text: "Bangor", at: [-68.778, 44.801] },
  { text: "Philadelphia", at: [-75.165, 39.953], from: 5.4 },
  { text: "Richmond", at: [-77.436, 37.541], from: 5.4 },
  { text: "Burlington", at: [-73.212, 44.476], from: 5.4 },
  { text: "Hartford", at: [-72.685, 41.764], from: 6.4 },
  { text: "Worcester", at: [-71.802, 42.263], from: 6.8 },
  { text: "Portsmouth", at: [-70.763, 43.072], from: 6.8 },
  { text: "Syracuse", at: [-76.147, 43.048], from: 6.4 },
  { text: "Atlantic Ocean", at: [-69.3, 39.6], kind: "water" },
  { text: "Gulf of Maine", at: [-68.6, 43.1], kind: "water" },
];

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);

export type SitePlace = MapPlace & { people: number; manager: string; area: string };

/** The offices, stores, schools and clinics of one made-up group of companies. */
export const sites: SitePlace[] = [
  {
    id: "hq",
    title: "Head Office",
    at: [-73.985, 40.748],
    icon: Buildings,
    note: "Fifth Avenue, New York",
    people: 214,
    manager: "Isabel Mason",
    area: "New York City",
  },
  {
    id: "newark",
    title: "Newark Warehouse",
    at: [-74.15, 40.72],
    icon: Warehouse,
    note: "Dock Street",
    people: 86,
    manager: "Timothy Allen",
    area: "New York City",
    tone: "warning",
    status: "Stock Count Late",
  },
  {
    id: "trenton",
    title: "Trenton Plant",
    at: [-74.76, 40.22],
    icon: Factory,
    note: "Riverside Park",
    people: 342,
    manager: "Diana Coleman",
    area: "New York City",
  },
  {
    id: "albany",
    title: "Albany Office",
    at: [-73.756, 42.653],
    icon: Buildings,
    note: "State Street",
    people: 38,
    manager: "Nathan Rutherford",
    area: "Upstate New York",
  },
  {
    id: "syracuse",
    title: "Syracuse Training Center",
    at: [-76.147, 43.048],
    icon: GraduationCap,
    note: "Erie Boulevard",
    people: 12,
    manager: "Alice Shaw",
    area: "Upstate New York",
  },
  {
    id: "hartford",
    title: "Hartford Warehouse",
    at: [-72.685, 41.764],
    icon: Warehouse,
    note: "Front Street",
    people: 44,
    manager: "Roger Bennett",
    area: "New England",
  },
  {
    id: "burlington",
    title: "Burlington Clinic",
    at: [-73.212, 44.476],
    icon: FirstAidKit,
    note: "Church Street",
    people: 21,
    manager: "Dr Sandra Harris",
    area: "New England",
  },
  {
    id: "portland",
    title: "Portland Office",
    at: [-70.257, 43.661],
    icon: Buildings,
    note: "Congress Street",
    people: 19,
    manager: "Katherine Randall",
    area: "New England",
  },
  {
    id: "buffalo",
    title: "Buffalo Plant",
    at: [-78.878, 42.886],
    icon: Factory,
    note: "Lakeshore Road",
    people: 128,
    manager: "Francis Nelson",
    area: "Upstate New York",
    tone: "danger",
    status: "Line 2 Stopped",
  },
  {
    id: "providence",
    title: "Providence Clinic",
    at: [-71.413, 41.824],
    icon: FirstAidKit,
    note: "Hope Street",
    people: 16,
    manager: "Dr Megan King",
    area: "New England",
  },
  {
    id: "pittsburgh",
    title: "Pittsburgh Training Center",
    at: [-79.996, 40.441],
    icon: GraduationCap,
    note: "Liberty Avenue",
    people: 9,
    manager: "Lawrence Palmer",
    area: "Pennsylvania",
  },
  {
    id: "baltimore",
    title: "Baltimore Office",
    at: [-76.612, 39.29],
    icon: Buildings,
    note: "Pratt Street",
    people: 27,
    manager: "Hilary Winslow",
    area: "Chesapeake",
  },
  {
    id: "richmond",
    title: "Richmond Warehouse",
    at: [-77.436, 37.541],
    icon: Warehouse,
    note: "Canal Street",
    people: 61,
    manager: "Kevin Jarvis",
    area: "Chesapeake",
    tone: "neutral",
    status: "Opens in January",
  },
];

/** The road from Newark to Portland, roughly: round New York and then up the coast. */
export const north: LngLat[] = [
  [-74.15, 40.72],
  [-73.95, 40.86],
  [-73.78, 40.93],
  [-73.54, 41.05],
  [-73.2, 41.18],
  [-72.93, 41.31],
  [-72.82, 41.48],
  [-72.75, 41.62],
  [-72.685, 41.764],
  [-72.45, 41.88],
  [-72.18, 42.02],
  [-72.05, 42.14],
  [-71.802, 42.263],
  [-71.65, 42.32],
  [-71.52, 42.47],
  [-71.36, 42.6],
  [-71.14, 42.72],
  [-70.93, 42.81],
  [-70.86, 42.93],
  [-70.763, 43.072],
  [-70.71, 43.14],
  [-70.66, 43.2],
  [-70.61, 43.27],
  [-70.57, 43.34],
  [-70.51, 43.41],
  [-70.45, 43.48],
  [-70.38, 43.55],
  [-70.31, 43.61],
  [-70.257, 43.661],
];
const south: LngLat[] = [
  [-74.76, 40.22],
  [-74.86, 40.12],
  [-75.05, 40.0],
  [-75.3, 39.85],
  [-75.55, 39.74],
  [-75.83, 39.61],
  [-76.1, 39.55],
  [-76.35, 39.42],
  [-76.612, 39.29],
  [-76.75, 39.15],
  [-76.9, 39.0],
  [-77.1, 38.82],
  [-77.28, 38.6],
  [-77.46, 38.3],
  [-77.47, 37.95],
  [-77.436, 37.541],
];
const hills: LngLat[] = [
  [-74.15, 40.72],
  [-74.12, 40.9],
  [-74.15, 41.1],
  [-74.08, 41.3],
  [-74.06, 41.5],
  [-74.03, 41.75],
  [-74.0, 41.93],
  [-73.95, 42.1],
  [-73.88, 42.3],
  [-73.8, 42.5],
  [-73.756, 42.653],
];

export type Vehicle = MapPlace & { driver: string; load: string; speed: number };

const vans: Vehicle[] = [
  {
    id: "t1",
    title: "UTT-6173",
    at: [-70.93, 42.81],
    heading: 32,
    icon: Truck,
    tone: "success",
    status: "On Time",
    note: "Medicines to Portland",
    seen: ago(1),
    driver: "Scott Foster",
    load: "6.2 t",
    speed: 54,
  },
  {
    id: "t2",
    title: "MME-7970",
    at: [-75.55, 39.74],
    heading: 232,
    icon: Truck,
    tone: "danger",
    status: "Late by 48 min",
    note: "Desks to Richmond",
    seen: ago(2),
    driver: "Martin Gardner",
    load: "3.8 t",
    speed: 0,
  },
  {
    id: "t3",
    title: "MHA-9422",
    at: [-74.0, 41.93],
    heading: 184,
    icon: Truck,
    tone: "success",
    status: "On Time",
    note: "Returns to Newark",
    seen: ago(3),
    driver: "Andrew Kingsley",
    load: "1.1 t",
    speed: 41,
  },
  {
    id: "t4",
    title: "BAU-9321",
    at: [-77.6, 43.05],
    heading: 268,
    icon: Truck,
    note: "Spare parts to Buffalo",
    seen: ago(74),
    driver: "Ivan Salter",
    load: "2.4 t",
    speed: 0,
  },
  {
    id: "t5",
    title: "JXV-4420",
    at: [-77.1, 38.82],
    heading: 222,
    icon: Truck,
    tone: "warning",
    status: "Late by 12 min",
    note: "Exam papers to Richmond",
    seen: ago(1),
    driver: "Ross Dixon",
    load: "0.4 t",
    speed: 62,
  },
];

export const fleet: Vehicle[] = vans.map((van) => ({ ...van, kind: "vans" }));

/** The parts of one trip share `trip`, so they light up together. */
export const trips: MapRoute[] = [
  {
    id: "north-done",
    trip: "north",
    kind: "driven",
    points: north.slice(0, 18),
    label: "Newark to Newburyport, driven",
    note: "UTT-6173, 382 km",
    state: "actual",
  },
  {
    id: "north-ahead",
    trip: "north",
    kind: "planned",
    points: north.slice(17),
    label: "To Portland, planned",
    note: "UTT-6173, 112 km",
    state: "planned",
  },
  {
    id: "south-done",
    trip: "south",
    kind: "driven",
    points: south.slice(0, 5),
    label: "Trenton to Wilmington, driven",
    note: "MME-7970, 87 km",
    status: "48 min Late",
    state: "actual",
    tone: "danger",
  },
  {
    id: "south-ahead",
    trip: "south",
    kind: "planned",
    points: south.slice(4),
    label: "To Richmond, planned",
    note: "MME-7970, 330 km",
    state: "planned",
  },
  {
    id: "hills",
    kind: "driven",
    points: hills,
    label: "Albany to Newark",
    note: "MHA-9422, 226 km",
    state: "actual",
    tone: "neutral",
  },
];

/** The key under the map. */
export const kinds: MapKind[] = [
  { id: "vans", name: "Vans" },
  { id: "driven", name: "Driven" },
  { id: "planned", name: "Planned" },
];

export const zones: MapArea[] = [
  { id: "west", label: "Same-Day Delivery", around: { at: [-74.0, 40.72], km: 62 } },
  {
    id: "rain",
    label: "Heavy Rain",
    tone: "warning",
    border: [
      [-79.6, 42.35],
      [-79.0, 43.0],
      [-77.9, 43.15],
      [-77.2, 42.8],
      [-77.4, 42.2],
      [-78.2, 41.95],
      [-79.0, 42.0],
    ],
  },
  { id: "closed", label: "Road Closed", tone: "danger", around: { at: [-74.9, 43.9], km: 34 } },
];

/** One morning on the road, from Newark to Portland. */
const DAY = "2026-12-23T";
const time = (clock: string) => new Date(`${DAY}${clock}:00-05:00`);
const legs: { from: number; to: number; start: string; end: string }[] = [
  { from: 0, to: 8, start: "05:10", end: "06:38" },
  { from: 8, to: 12, start: "07:02", end: "08:05" },
  { from: 12, to: 19, start: "08:52", end: "10:21" },
  { from: 19, to: 28, start: "10:40", end: "12:46" },
];
/** Faster and slower in turns, as on a real road. */
const pace = [1, 1.25, 0.8, 1.4, 0.9, 1.15, 0.7, 1.3, 1];

export const trip: JourneyPoint[] = legs.flatMap(({ from, to, start, end }) => {
  const a = time(start).getTime();
  const b = time(end).getTime();
  const fine: { at: LngLat; cost: number }[] = [];
  for (let i = from; i < to; i += 1) {
    const [x0, y0] = north[i] as LngLat;
    const [x1, y1] = north[i + 1] as LngLat;
    for (let k = 0; k < 4; k += 1)
      fine.push({
        at: [x0 + ((x1 - x0) * k) / 4, y0 + ((y1 - y0) * k) / 4],
        cost: Math.hypot(x1 - x0, y1 - y0) * (pace[(i * 4 + k * 3) % pace.length] ?? 1),
      });
  }
  const all = fine.reduce((sum, each) => sum + each.cost, 0);
  let spent = 0;
  const list = fine.map((each) => {
    const point = { at: each.at, time: a + (spent / all) * (b - a) };
    spent += each.cost;
    return point;
  });
  return [...list, { at: north[to] as LngLat, time: b }];
});

export const tripStops: JourneyStop[] = [
  {
    id: "s0",
    title: "Newark Warehouse",
    at: north[0] as LngLat,
    arrived: time("04:40"),
    left: time("05:10"),
    planned: time("04:40"),
    note: "Loaded 14 pallets",
  },
  {
    id: "s1",
    title: "Hartford Warehouse",
    at: north[8] as LngLat,
    arrived: time("06:38"),
    left: time("07:02"),
    planned: time("06:40"),
    note: "3 pallets off",
  },
  {
    id: "s2",
    title: "Worcester Weighbridge",
    at: north[12] as LngLat,
    arrived: time("08:05"),
    left: time("08:52"),
    planned: time("07:50"),
    note: "Line of 9 trucks",
  },
  {
    id: "s3",
    title: "Portsmouth Clinic",
    at: north[19] as LngLat,
    arrived: time("10:21"),
    left: time("10:40"),
    planned: time("09:45"),
    note: "2 pallets off",
  },
  {
    id: "s4",
    title: "Portland Office",
    at: north[28] as LngLat,
    arrived: time("12:46"),
    planned: time("12:15"),
    note: "9 pallets off",
  },
];

export interface Address extends LocationMatch {
  note: string;
}

/** A small address book, in place of the search of a real app. */
export const addresses: Address[] = [
  { id: "a1", address: "12 Lake Street", note: "New York, NY 10011", at: [-73.999, 40.742] },
  { id: "a2", address: "48 Lake Avenue", note: "Albany, NY 12206", at: [-73.772, 42.663] },
  { id: "a3", address: "7 Harbor Street", note: "Baltimore, MD 21202", at: [-76.603, 39.285] },
  { id: "a4", address: "230 Temple Street", note: "Portland, ME 04101", at: [-70.262, 43.658] },
  { id: "a5", address: "91 Station Street", note: "Pittsburgh, PA 15206", at: [-79.925, 40.463] },
  { id: "a6", address: "3 Lakeside Terrace", note: "Providence, RI 02906", at: [-71.392, 41.841] },
];

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export async function findAddress(query: string): Promise<Address[]> {
  await wait(300);
  const words = query.toLowerCase();
  return addresses.filter((each) => `${each.address} ${each.note}`.toLowerCase().includes(words));
}

export async function nameSpot([lng, lat]: LngLat): Promise<string | null> {
  await wait(400);
  const near = towns
    .filter((town) => town.kind !== "water")
    .map((town) => ({ town, km: kmBetween(town.at, [lng, lat]) }))
    .sort((a, b) => a.km - b.km)[0];
  if (!near) return null;
  return near.km < 4
    ? `Center of ${near.town.text}`
    : `${Math.round(near.km)} km from ${near.town.text}`;
}
