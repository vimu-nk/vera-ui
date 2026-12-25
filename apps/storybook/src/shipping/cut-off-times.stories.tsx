import { Button } from "@vera-ui/react";
import { type CutOffSailing, CutOffTimes } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

/** Fixed, so the examples look the same on every visit: 3:00 PM in Los Angeles. */
const NOW = "2026-12-23T09:30:00Z";
const inHours = (hours: number) => new Date(Date.parse(NOW) + hours * 3_600_000);
const losAngeles = {
  code: "USLAX",
  name: "Los Angeles",
  terminal: "South Terminal",
  timeZone: "America/Los_Angeles",
};

const sailings: readonly CutOffSailing[] = [
  {
    id: "summit",
    vessel: "Vera Summit",
    voyage: "057W",
    port: losAngeles,
    departs: { planned: inHours(48) },
    cutOffs: [
      { kind: "documents", at: inHours(20.5) },
      { kind: "weights", at: inHours(24.5) },
      { kind: "dangerous", at: inHours(-19), done: true },
      { kind: "reefers", at: inHours(33) },
      { kind: "containers", at: inHours(30) },
    ],
  },
  {
    id: "tide",
    vessel: "Vera Tide",
    voyage: "330W",
    port: losAngeles,
    departs: { planned: inHours(33), expected: inHours(39) },
    cutOffs: [
      { kind: "documents", at: inHours(-5), done: true },
      { kind: "weights", at: inHours(2.5), was: inHours(-3.5) },
      { kind: "dangerous", at: inHours(-26) },
      { kind: "containers", at: inHours(15), was: inHours(9) },
    ],
  },
  {
    id: "monsoon",
    vessel: "Vera Monsoon",
    voyage: "019N",
    port: { code: "USSAN", name: "San Diego", timeZone: "America/Los_Angeles" },
    departs: { planned: inHours(20) },
    cutOffs: [
      { kind: "documents", at: inHours(-2), done: false },
      { kind: "weights", at: inHours(-1), done: true },
      { kind: "containers", at: inHours(3.25) },
    ],
  },
  {
    id: "aurora",
    vessel: "Vera Aurora",
    voyage: "611E",
    port: {
      code: "USSAV",
      name: "Savannah",
      terminal: "Western Docks",
      timeZone: "America/New_York",
    },
    departs: { planned: inHours(124.5) },
    cutOffs: [
      { kind: "documents", at: inHours(74.5) },
      { kind: "weights", at: inHours(98.5) },
      { kind: "dangerous", at: inHours(50.5) },
      { kind: "reefers", at: inHours(110.5) },
      { kind: "containers", at: inHours(100.5) },
    ],
  },
];

const meta = preview.meta({
  title: "Shipping/Cut-Off Times",
  component: CutOffTimes,
  parameters: { layout: "padded" },
  args: { label: "Cut-Offs This Week", sailings, now: NOW },
});

/** The nearest cut-off is on top. Each row uses the clock of its own port. */
export const Overview = meta.story({
  render: () => <CutOffTimes label="Cut-Offs This Week" sailings={sailings} now={NOW} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^Next is Weights for Vera Tide/)).toBeVisible();
    await expect(canvas.getByText("Missed")).toBeVisible();
  },
});

export const WithAnAction = meta.story({
  name: "With an Action",
  render: () => (
    <CutOffTimes
      label="Cut-Offs This Week"
      sailings={sailings}
      now={NOW}
      onSelect={() => {}}
      renderEnd={() => (
        <Button variant="secondary" size="sm">
          Send Documents
        </Button>
      )}
    />
  ),
});

export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <CutOffTimes label="Cut-Offs This Week" sailings={sailings} now={NOW} />
    </div>
  ),
});
