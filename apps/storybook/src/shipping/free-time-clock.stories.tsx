import { ChartFrame } from "@vera-ui/react";
import { FreeTimeClock, freeTimeDays, freeTimeOn, lastFreeDay } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { containerNumber, demurrage } from "./data";

const meta = preview.meta({
  title: "Shipping/Free Time Clock",
  component: FreeTimeClock,
  parameters: { layout: "padded" },
  args: { ...demurrage, today: "2026-12-17" },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="VERU 482910 6" footer="Import contract, Los Angeles" className="max-w-3xl">
      <FreeTimeClock {...demurrage} today="2026-12-17" />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("3 Days Left")).toBeVisible();
    await expect(lastFreeDay(demurrage)).toBe("2026-12-20");
    // Five days at 60, then two at 110.
    await expect(freeTimeOn(demurrage, "2026-12-27")).toMatchObject({ cost: 520, rate: 110 });
    // Christmas doesn't use up a free day, so the last one moves on.
    await expect(lastFreeDay({ ...demurrage, freeDays: 13, skip: ["2026-12-25"] })).toBe(
      "2026-12-27",
    );
    await expect(lastFreeDay({ ...demurrage, workingDays: true })).toBe("2026-12-22");
    await expect(freeTimeDays(demurrage, "2026-12-13")).toHaveLength(0);
  },
});

export const Charged = meta.story({
  render: () => (
    <ChartFrame title="VERU 118204 7" footer="Import contract, Los Angeles" className="max-w-3xl">
      <FreeTimeClock {...demurrage} today="2026-12-27" />
    </ChartFrame>
  ),
});

export const Detention = meta.story({
  name: "Detention With Holidays",
  render: () => (
    <ChartFrame title="VERU 306551 2" footer="Working days only" className="max-w-3xl">
      <FreeTimeClock
        {...demurrage}
        charge="Detention"
        start="2026-12-18"
        workingDays
        skip={["2026-12-25"]}
        today="2026-12-28"
      />
    </ChartFrame>
  ),
});

const list = ["2026-12-15", "2026-12-19", "2026-12-20", "2026-12-23", "2027-01-03"];
export const Small = meta.story({
  name: "In a List",
  render: () => (
    <ul className="flex max-w-md flex-col">
      {list.map((today, i) => (
        <li
          key={today}
          className="flex items-center justify-between gap-6 border-b border-border-subtle-01 py-3 type-body-compact-01 text-text-primary"
        >
          {containerNumber(482910 + i)}
          <FreeTimeClock {...demurrage} today={today} size="sm" className="w-40" />
        </li>
      ))}
    </ul>
  ),
});
