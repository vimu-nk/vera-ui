import type { LngLat, MapName } from "@vera-ui/maps";
import type { MapPort, TrackedVessel } from "@vera-ui/shipping/map";

/** The west coast of America to the east coast by sea, through the Panama Canal. Rough, but at sea. */
const way: readonly LngLat[] = [
  [-122.5, 47.9],
  [-123.2, 48.25],
  [-125, 48.5],
  [-125.5, 46],
  [-125.3, 43.5],
  [-125, 41],
  [-123.9, 38.9],
  [-122.6, 37.7],
  [-123, 36.8],
  [-122, 35.6],
  [-121, 34.4],
  [-119.8, 33.9],
  [-118.9, 33.7],
  [-118.2, 33.6],
  [-117.7, 31.8],
  [-116.2, 27.8],
  [-113, 23.4],
  [-107, 19.4],
  [-101, 15.8],
  [-94.5, 13],
  [-87, 9],
  [-81, 6.7],
  [-79.4, 8.4],
  [-80, 9.6],
  [-77.5, 13],
  [-75, 17.6],
  [-74, 20],
  [-74.4, 22.4],
  [-75.6, 25.2],
  [-77.2, 27.6],
  [-79, 30],
  [-80.6, 31.95],
  [-78.6, 32.4],
  [-75.2, 34.8],
  [-74.3, 37],
  [-73.9, 40.3],
];

export const fleetPorts: readonly MapPort[] = [
  { code: "USSEA", name: "Seattle", at: [-122.4, 47.7] },
  { code: "USOAK", name: "Oakland", at: [-122.4, 37.75] },
  { code: "USLAX", name: "Los Angeles", at: [-118.2, 33.75] },
  { code: "USSAV", name: "Savannah", at: [-81.1, 32.1] },
  { code: "USNYC", name: "New York", at: [-74.1, 40.65] },
];

export const seas: readonly MapName[] = [
  { at: [-135, 24], text: "Pacific Ocean", kind: "water" },
  { at: [-72, 14.5], text: "Caribbean Sea", kind: "water" },
  { at: [-66, 32], text: "Atlantic Ocean", kind: "water" },
];

const hour = 3_600_000;
const from = (hours: number) => new Date(Date.now() + hours * hour);

const bearing = (a: LngLat, b: LngLat) => {
  const rad = Math.PI / 180;
  const [x1, y1, x2, y2] = [a[0] * rad, a[1] * rad, b[0] * rad, b[1] * rad];
  const y = Math.sin(x2 - x1) * Math.cos(y2);
  const x = Math.cos(y1) * Math.sin(y2) - Math.sin(y1) * Math.cos(y2) * Math.cos(x2 - x1);
  return (Math.atan2(y, x) / rad + 360) % 360;
};

/** Puts a vessel between two spots of the way: 14.3 is just after the fifteenth. */
function on(spot: number, back = false) {
  const line = back ? [...way].reverse() : way;
  const i = Math.floor(spot);
  const [a, b] = [line[i] as LngLat, line[i + 1] as LngLat];
  const share = spot - i;
  return {
    at: [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share] as LngLat,
    heading: bearing(a, b),
    sailed: line.slice(0, i + 1),
    ahead: line.slice(i + 1),
  };
}

export const vessels: readonly TrackedVessel[] = [
  {
    id: "horizon",
    name: "Vera Horizon",
    voyage: "612W",
    service: "Pacific Atlantic 2",
    ...on(14.55),
    speed: 16.4,
    seen: from(-0.4),
    next: {
      code: "USSAV",
      name: "Savannah",
      timeZone: "America/New_York",
      arrive: { planned: from(340), expected: from(370) },
    },
  },
  {
    id: "aurora",
    name: "Vera Aurora",
    voyage: "610W",
    service: "Pacific Atlantic 2",
    ...on(29.6),
    speed: 17.1,
    seen: from(-0.2),
    next: {
      code: "USSAV",
      name: "Savannah",
      timeZone: "America/New_York",
      arrive: { planned: from(52) },
    },
  },
  {
    id: "summit",
    name: "Vera Summit",
    voyage: "616W",
    service: "Pacific Atlantic 2",
    ...on(4.2),
    speed: 15.8,
    seen: from(-0.9),
    next: {
      code: "USOAK",
      name: "Oakland",
      timeZone: "America/Los_Angeles",
      arrive: { planned: from(44), expected: from(49) },
    },
  },
  {
    id: "tide",
    name: "Vera Tide",
    voyage: "331E",
    service: "California Express",
    ...on(18.4, true),
    speed: 14.2,
    seen: from(-9),
    next: {
      code: "USLAX",
      name: "Los Angeles",
      timeZone: "America/Los_Angeles",
      arrive: { planned: from(150) },
    },
  },
  {
    id: "meridian",
    name: "Vera Meridian",
    voyage: "204E",
    service: "California Express",
    ...on(22, true),
    heading: 205,
    state: "waiting",
    seen: from(-0.1),
    next: {
      code: "USLAX",
      name: "Los Angeles",
      timeZone: "America/Los_Angeles",
      arrive: { planned: from(-3), expected: from(6) },
    },
  },
  {
    id: "lotus",
    name: "Vera Lotus",
    voyage: "118W",
    service: "Pacific Atlantic 2",
    ...on(24.6),
    speed: 18,
    seen: from(-1.2),
    next: {
      code: "USSAV",
      name: "Savannah",
      timeZone: "America/New_York",
      arrive: { planned: from(190), expected: from(189) },
    },
  },
  {
    id: "pearl",
    name: "Vera Pearl",
    voyage: "142E",
    service: "West Coast Loop",
    ...on(28, true),
    heading: 75,
    state: "alongside",
    seen: from(-0.3),
    next: {
      code: "USOAK",
      name: "Oakland",
      timeZone: "America/Los_Angeles",
      arrive: { planned: from(-9), actual: from(-8) },
    },
  },
];
