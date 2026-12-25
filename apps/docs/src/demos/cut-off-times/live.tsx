import { type CutOffSailing, CutOffTimes } from "@vera-ui/shipping";

const NOW = "2026-12-23T09:30:00-05:00";
const inHours = (hours: number) => new Date(Date.parse(NOW) + hours * 3_600_000);
const sailings: CutOffSailing[] = [
  {
    id: "tide",
    vessel: "Vera Tide",
    voyage: "330W",
    port: { code: "USLAX", name: "Los Angeles", timeZone: "America/Los_Angeles" },
    departs: { planned: inHours(33), expected: inHours(39) },
    cutOffs: [
      { kind: "documents", at: inHours(-5), done: true },
      { kind: "weights", at: inHours(2.5), was: inHours(-3.5) },
      { kind: "containers", at: inHours(15), was: inHours(9) },
    ],
  },
  {
    id: "aurora",
    vessel: "Vera Aurora",
    voyage: "611E",
    port: { code: "USSAV", name: "Savannah", timeZone: "America/New_York" },
    departs: { planned: inHours(124.5) },
    cutOffs: [
      { kind: "documents", at: inHours(74.5) },
      { kind: "weights", at: inHours(98.5) },
      { kind: "dangerous", at: inHours(50.5) },
      { kind: "containers", at: inHours(100.5) },
    ],
  },
];

export default function Example() {
  return <CutOffTimes label="Cut-Offs This Week" sailings={sailings} now={NOW} />;
}
