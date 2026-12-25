import type { RecoveryOption, RecoveryPort } from "@vera-ui/shipping";

const HOUR = 3_600_000;

/** What lies ahead of the late vessel, after Los Angeles. */
export const recoveryPorts: readonly RecoveryPort[] = [
  {
    code: "PABLB",
    name: "Panama Canal",
    timeZone: "America/Panama",
    planned: "2026-12-29T03:00:00Z",
  },
  {
    code: "USSAV",
    name: "Savannah",
    timeZone: "America/New_York",
    planned: "2027-01-07T04:00:00Z",
  },
  {
    code: "USNYC",
    name: "New York",
    timeZone: "America/New_York",
    planned: "2027-01-10T05:00:00Z",
  },
  { code: "USORF", name: "Norfolk", timeZone: "America/New_York", planned: "2027-01-13T06:00:00Z" },
  {
    code: "USOAK",
    name: "Oakland",
    timeZone: "America/Los_Angeles",
    planned: "2027-02-06T01:00:00Z",
  },
];

/** The ports with hours of delay, `null` where she skips one. */
const calls = (...late: (number | null)[]) =>
  recoveryPorts.map((port, i) => {
    const hours = late[i];
    return {
      port: port.code,
      ...(typeof hours === "number" && {
        arrive: new Date(Date.parse(String(port.planned)) + hours * HOUR),
      }),
    };
  });

export const recoveryOptions: readonly RecoveryOption[] = [
  {
    id: "keep",
    title: "Change Nothing",
    actions: ["16 kn all the way"],
    calls: calls(32, 33, 34, 34, 28),
    fuel: 0,
    cost: 0,
    bookings: 412,
  },
  {
    id: "fast",
    title: "Sail Faster",
    actions: ["18.5 kn from Los Angeles to Savannah"],
    calls: calls(18, 6, 4, 1, 0),
    fuel: 318,
    cost: 196_000,
    bookings: 64,
  },
  {
    id: "short",
    title: "Faster and Shorter Stay",
    actions: ["17.5 kn to Savannah", "Two more cranes in Savannah"],
    calls: calls(24, 14, 2, 1, 0),
    fuel: 184,
    cost: 131_000,
    bookings: 88,
    recommended: "On time in New York for a third less",
  },
  {
    id: "skip",
    title: "Skip New York",
    actions: ["New York boxes go by feeder from Savannah"],
    calls: calls(32, 33, null, 0, 0),
    fuel: -42,
    cost: 174_000,
    bookings: 365,
  },
];
