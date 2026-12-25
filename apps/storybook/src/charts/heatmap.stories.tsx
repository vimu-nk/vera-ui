import { ChartFrame, Heatmap } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { gateHours, gateRows } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Heatmap",
  component: Heatmap,
  parameters: { layout: "padded" },
  args: { columns: gateHours, rows: gateRows },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Trucks at the Gate" footer="Average of the last 8 weeks">
      <Heatmap columns={gateHours} rows={gateRows} valueLabel="Trucks" />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/is highest at/).length).toBeGreaterThan(0);
  },
});

const usual = gateRows.map((row) => row.values.map((_, h) => 34 + ((h * 13) % 40)));
export const Diverging = meta.story({
  name: "Above and Below",
  render: () => (
    <ChartFrame title="Trucks Compared With Last Year">
      <Heatmap
        columns={gateHours}
        rows={gateRows.map((row, d) => ({
          label: row.label,
          values: row.values.map((value, h) =>
            value === null ? null : value - (usual[d]?.[h] as number),
          ),
        }))}
        valueLabel="Trucks"
        scale="diverging"
        format={{ signed: true }}
      />
    </ChartFrame>
  ),
});
