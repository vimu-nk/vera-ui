import {
  type ScheduleItem,
  type ScheduleResource,
  toInstant,
  type UnplannedItem,
  type WorkingWeek,
} from "@vera-ui/react";
import { faces } from "../data-display/data";

/** Every schedule here follows one place, whatever the clock of the person who looks. */
export const ZONE = "America/New_York";

const pad = (n: number) => String(n).padStart(2, "0");
/** Today in New York, as a plain day. */
export const TODAY = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(new Date());
/** The plain day that many days from today. */
export const day = (by: number) =>
  new Date(Date.parse(TODAY) + by * 86_400_000).toISOString().slice(0, 10);
/** Monday of the week on show. That week starts on a Sunday, so on a Sunday it is tomorrow. */
export const MONDAY = day(1 - new Date(TODAY).getUTCDay());
export const weekday = (by: number) =>
  new Date(Date.parse(MONDAY) + by * 86_400_000).toISOString().slice(0, 10);
/** A moment on the clock of New York: `at(day(0), 9.5)` is today at 9:30 AM. */
export const at = (on: string, hours: number) =>
  toInstant(on, `${pad(Math.floor(hours))}:${pad(Math.round((hours % 1) * 60))}`, ZONE);

export const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const shop = [
  { from: "08:00", to: "12:00" },
  { from: "13:00", to: "17:00" },
];
export const shopHours: WorkingWeek = {
  days: {
    1: shop,
    2: shop,
    3: shop,
    4: shop,
    5: shop,
    6: [{ from: "08:00", to: "13:00" }],
    0: shop,
  },
};

export const bays: ScheduleResource[] = [
  { id: "bay-1", name: "Bay 1", description: "Two-post lift", group: "Light Vehicles" },
  { id: "bay-2", name: "Bay 2", description: "Two-post lift", group: "Light Vehicles" },
  { id: "bay-3", name: "Bay 3", description: "Wheel alignment", group: "Light Vehicles" },
  { id: "bay-4", name: "Bay 4", description: "Inspection pit", group: "Trucks and Buses" },
  { id: "bay-5", name: "Bay 5", description: "Four-post lift", group: "Trucks and Buses" },
];

const job = (
  id: string,
  title: string,
  note: string,
  resource: string,
  on: string,
  from: number,
  to: number,
  more: Partial<ScheduleItem> = {},
): ScheduleItem => ({ id, title, note, resource, start: at(on, from), end: at(on, to), ...more });

export const jobs: ScheduleItem[] = [
  job("j1", "Full Service", "GFH-4070", "bay-1", TODAY, 8, 10.5, {
    state: "actual",
    color: "teal",
  }),
  job("j2", "Brake Check", "TAH-4573", "bay-1", TODAY, 11, 12),
  job("j3", "Oil Change", "RKE-6421", "bay-1", TODAY, 13.5, 14.5),
  job("j4", "Gearbox Repair", "GMX-9974", "bay-2", TODAY, 8.5, 13.5, {
    state: "actual",
    color: "purple",
    planned: { start: at(TODAY, 8), end: at(TODAY, 12) },
  }),
  job("j5", "Battery Swap", "HAT-5124", "bay-2", TODAY, 13, 14),
  job("j6", "Wheel Alignment", "ERR-2423", "bay-3", TODAY, 9, 10, { color: "teal" }),
  job("j7", "Tire Change", "LLO-6724", "bay-3", TODAY, 10.25, 11.75),
  job("j8", "Yearly Inspection", "OJJ-4271", "bay-4", TODAY, 8, 12, {
    color: "orange",
    locked: true,
  }),
  job("j9", "Clutch Repair", "TUA-5125", "bay-4", TODAY, 13, 16.5, { color: "purple" }),
  job("j10", "Air Brake Service", "YWN-9070", "bay-5", TODAY, 9.5, 11.5, {
    color: "teal",
    planned: { start: at(TODAY, 8.5), end: at(TODAY, 10.5) },
  }),
  job("k1", "Full Service", "HJM-6172", "bay-1", day(1), 8, 10.5, { color: "teal" }),
  job("k2", "Engine Check", "NXM-5972", "bay-2", day(1), 9, 12, { color: "purple" }),
  job("k3", "Yearly Inspection", "ANO-2224", "bay-4", day(1), 8, 12, { color: "orange" }),
  job("k4", "Oil Change", "TKP-9375", "bay-3", day(2), 10, 11),
  job("k5", "Body Repair", "WDS-7270", "bay-5", day(1), 13, 17, { color: "purple" }),
  job("k6", "Tire Change", "ATN-5874", "bay-5", day(2), 8, 10),
  job("k7", "Brake Check", "VUS-5075", "bay-2", day(-1), 10, 11.5, { state: "actual" }),
  job("k8", "Full Service", "XSP-7725", "bay-1", day(-1), 8, 11, {
    state: "actual",
    color: "teal",
  }),
  job("k9", "Clutch Repair", "LWL-4119", "bay-3", day(-2), 8, 12, {
    state: "actual",
    color: "purple",
  }),
];

export const waiting: UnplannedItem[] = [
  { id: "w1", title: "Replace Front Tires", note: "HBV-2625", minutes: 90, due: day(0) },
  {
    id: "w2",
    title: "Air Conditioning Repair",
    note: "RWY-9022",
    minutes: 150,
    color: "purple",
    due: day(1),
  },
  { id: "w3", title: "Headlight Adjustment", note: "OLV-9373", minutes: 30 },
  {
    id: "w4",
    title: "Yearly Inspection",
    note: "YTA-7023",
    minutes: 240,
    color: "orange",
    due: day(3),
  },
  { id: "w5", title: "Oil Change", note: "LJL-9174", minutes: 60 },
];

const home = { before: 30, after: 25 };
export const nurses: ScheduleResource[] = [
  {
    id: "p1",
    name: "Nicole Parker",
    description: "Home nurse",
    kind: "person",
    image: faces.nicole,
  },
  {
    id: "p2",
    name: "Roger Bennett",
    description: "Physiotherapist",
    kind: "person",
    image: faces.roger,
  },
  {
    id: "p3",
    name: "Diana Foster",
    description: "Home nurse",
    kind: "person",
    image: faces.diana,
  },
  { id: "p4", name: "Kevin Shaw", description: "Trainee", kind: "person" },
];
export const visits: ScheduleItem[] = [
  job("v1", "First Visit", "Camden", "p1", TODAY, 9, 10, { travel: home }),
  job("v2", "Dressing Change", "Jersey City", "p1", TODAY, 11.5, 12.25, {
    travel: { before: 20, after: 20 },
    color: "teal",
  }),
  job("v3", "Exercise Session", "Richmond", "p2", TODAY, 8.5, 9.5, {
    travel: { before: 15 },
    color: "purple",
  }),
  job("v4", "Exercise Session", "Brooklyn", "p2", TODAY, 10, 11, {
    travel: { before: 20, after: 30 },
    color: "purple",
  }),
  job("v5", "Blood Test", "Astoria", "p3", TODAY, 8, 8.5, {
    travel: { after: 25 },
    color: "teal",
  }),
  job("v6", "First Visit", "Harlem", "p3", TODAY, 14, 15.5, { travel: home }),
  job("v7", "Training", "Main office", "p4", TODAY, 9, 12, { color: "gray" }),
];
