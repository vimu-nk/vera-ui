import { Freshness, type SyncState, SyncStatus } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const NOW = new Date("2026-12-21T09:30:00").getTime();

const meta = preview.meta({
  title: "Feedback/Freshness",
  component: Freshness,
  args: { updatedAt: NOW - 2 * 60_000, now: NOW },
});

export const Default = meta.story({
  name: "Updated a Moment Ago",
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Updated 2 min ago");
  },
});

export const Live = meta.story({
  args: { live: true, updatedAt: NOW - 5_000 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Live");
  },
});

export const Stale = meta.story({
  name: "Out of Date",
  args: { updatedAt: NOW - 3 * 3600_000, onRefresh: fn() },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Out of Date");
    await userEvent.click(canvas.getByRole("button", { name: "Refresh" }));
    await expect(args.onRefresh).toHaveBeenCalled();
  },
});

export const StreamStopped = meta.story({
  name: "Live Stream Stopped",
  args: { live: true, updatedAt: NOW - 8 * 60_000, staleAfter: 60_000 },
});

export const OnADashboard = meta.story({
  name: "On a Dashboard Card",
  render: () => {
    const [refreshing, setRefreshing] = useState(false);
    const [updated, setUpdated] = useState(NOW - 12 * 60_000);
    return (
      <div className="w-80 rounded-container border border-border-subtle-01 bg-layer-01 p-4">
        <div className="type-label-01 text-text-secondary">Cash on Hand</div>
        <div className="mt-1 type-metric-02">$4.82m</div>
        <Freshness
          className="mt-2"
          now={NOW}
          updatedAt={updated}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            setTimeout(() => {
              setUpdated(NOW);
              setRefreshing(false);
            }, 800);
          }}
        />
      </div>
    );
  },
});

export const Sync = meta.story({
  name: "Sync Status (Your Changes)",
  render: () => (
    <div className="flex flex-col gap-3">
      {(["saving", "synced", "waiting", "offline", "error"] as SyncState[]).map((s) => (
        <SyncStatus key={s} state={s} pending={3} onRetry={() => {}} />
      ))}
    </div>
  ),
});
