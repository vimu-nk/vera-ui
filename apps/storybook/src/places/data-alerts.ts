import type { Alert, AlertPerson } from "@vera-ui/react";
import { faces } from "../data-display/data";

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);

/** What a site with cold stores, vehicles and a workshop calls about on a busy morning. */
export const siteAlerts = (): Alert[] => [
  {
    id: "cold",
    title: "Cold Store Too Warm",
    severity: "critical",
    value: "14.2 °C",
    reason: "Above 8 °C for 12 minutes.",
    source: "Cold Store 2",
    at: ago(12),
    related: "power-b",
  },
  {
    id: "fans",
    title: "Fans Stopped",
    severity: "high",
    reason: "No signal from both fans.",
    source: "Cold Store 2",
    at: ago(13),
    related: "power-b",
  },
  {
    id: "power",
    title: "Power Lost",
    severity: "high",
    reason: "Line B is off, the generator did not start.",
    source: "Building B",
    at: ago(14),
    related: "power-b",
  },
  {
    id: "bus",
    title: "Bus Off Its Route",
    severity: "high",
    value: "2.4 km",
    reason: "More than 500 m from the staff route for 6 minutes.",
    source: "HFR-4071",
    at: ago(6),
  },
  {
    id: "tire",
    title: "Tire Pressure Low",
    severity: "high",
    value: "5.1 bar",
    reason: "Rear left is under 6 bar.",
    source: "UTT-6173",
    at: ago(31),
    takenBy: { id: "nathan", name: "Nathan Preston" },
  },
  {
    id: "door",
    title: "Gate Left Open",
    severity: "medium",
    reason: "Open for 18 minutes with nobody there.",
    source: "Gate 3",
    at: ago(18),
  },
  {
    id: "stock",
    title: "Diesel Under a Quarter",
    severity: "medium",
    value: "22%",
    reason: "At this speed it lasts until Friday.",
    source: "Tank 1",
    at: ago(75),
  },
  {
    id: "battery",
    title: "Tracker Battery Low",
    severity: "low",
    value: "9%",
    reason: "Lasts about two days.",
    source: "GFH-4070",
    at: ago(140),
  },
  {
    id: "filter",
    title: "Change Air Filter",
    severity: "low",
    reason: "5,000 hours since the last one.",
    source: "Compressor 1",
    at: ago(300),
    snoozedUntil: new Date(Date.now() + 95 * 60_000),
  },
];

export const onDuty: AlertPerson[] = [
  { id: "nathan", name: "Nathan Preston", description: "Workshop, until 6:00 PM" },
  { id: "gavin", name: "Gavin Abernathy", description: "Buildings, until 10:00 PM" },
  { id: "diana", name: "Diana Foster", image: faces.diana, description: "Operations" },
];
