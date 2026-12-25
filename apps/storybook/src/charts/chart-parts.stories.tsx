import { ChartKey, ChartTable, ChartTooltip } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { attendance, branches } from "./data";

const meta = preview.meta({ title: "Charts and Metrics/Chart Key, Tooltip and Table" });

export const Key = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <ChartKey
        items={[
          { key: "a", name: "Permanent", color: 1 },
          { key: "b", name: "Temporary", color: 2 },
          { key: "c", name: "Casual", color: 3 },
          { key: "d", name: "Interns", color: 4 },
          { key: "e", name: "Contractors", color: 5 },
          { key: "f", name: "Volunteers", color: 6 },
          { key: "g", name: "Seasonal", color: 7 },
          { key: "h", name: "Agency", color: 8 },
        ]}
        hidden={new Set(["c"])}
        onToggle={() => {}}
      />
      <ChartKey
        mark="line"
        items={[
          { key: "a", name: "New York", color: 1 },
          { key: "b", name: "Albany", color: 2 },
        ]}
      />
    </div>
  ),
});

export const Tooltip = meta.story({
  render: () => (
    <ChartTooltip
      title="December 2026"
      state="So Far"
      active="b"
      rows={[
        { key: "a", name: "New York", value: "94.5%", color: 1 },
        { key: "b", name: "Albany", value: "93%", color: 2 },
        { key: "c", name: "Baltimore", value: null, color: 3 },
      ]}
      footer="Albany is up 3 points on November"
    />
  ),
});

export const Table = meta.story({
  render: () => (
    <ChartTable
      label="Attendance by Branch"
      data={attendance}
      x="month"
      series={branches}
      format={{ type: "percent", decimals: 1 }}
      className="w-[36rem] max-w-full"
    />
  ),
});
