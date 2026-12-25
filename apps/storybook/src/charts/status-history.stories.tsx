import { type HistoryEntry, StatusHistory } from "@vera-ui/react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";

const LATE = new Set([11, 34, 52, 53, 71]);
const entries: HistoryEntry[] = Array.from({ length: 90 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 8, 22 + i));
  const label = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
  if (i === 27) return { label, tone: "danger", text: "Bank link down for 3 hours" };
  if (LATE.has(i)) return { label, tone: "warning", text: "Late by 20 minutes" };
  if (i === 0) return { label, tone: "neutral", text: "Not running yet" };
  return { label, tone: "success", text: "On time" };
});

const meta = preview.meta({
  title: "Charts and Metrics/Status History",
  component: StatusHistory,
  parameters: { layout: "padded" },
  args: {
    label: "Bank Transfers",
    entries,
    summary: "93.3% on time",
    className: "max-w-3xl",
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const blocks = canvas.getAllByRole("button");
    blocks.at(-1)?.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(blocks.at(-2)).toHaveFocus();
    await expect(canvas.getByText("December 19")).toBeVisible();
    blocks.at(-2)?.blur();
  },
});

export const Several = meta.story({
  render: () => (
    <div className="flex max-w-3xl flex-col gap-5">
      <StatusHistory label="Pay Stub Emails" entries={entries} summary="93.3% on time" />
      <StatusHistory
        label="Attendance Import"
        summary="100% on time"
        entries={entries.map((entry) => ({ ...entry, tone: "success", text: "On time" }))}
      />
      <StatusHistory
        label="Last 12 Fire Drills"
        summary="1 missed"
        entries={Array.from({ length: 12 }, (_, i) => ({
          label: `Drill ${i + 1}`,
          tone: i === 7 ? "danger" : "success",
          text: i === 7 ? "Missed" : "Done in 4 minutes",
        }))}
      />
    </div>
  ),
});
