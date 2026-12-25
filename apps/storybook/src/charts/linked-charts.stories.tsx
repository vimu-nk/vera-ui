import { BarChart, ChartFrame, LineChart, LinkedCharts } from "@vera-ui/react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { daily, happenings } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Linked Charts",
  component: LinkedCharts,
  parameters: { layout: "padded" },
  args: { children: null },
});

/** Pins with letters, and a list that says what happened. */
export const Events = meta.story({
  name: "Events and Looking Closer",
  render: () => (
    <ChartFrame title="Orders a Day" className="max-w-5xl">
      <LineChart
        data={daily}
        x="date"
        series={[{ key: "orders", name: "Orders" }]}
        events={happenings}
        zoom
      />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Payment Outage")).toBeVisible();
    const start = canvas.getByRole("slider", { name: /Start/ });
    start.focus();
    await userEvent.keyboard("{PageUp}{PageUp}");
    await expect(await canvas.findByRole("button", { name: "Show All" })).toBeVisible();
    start.blur();
  },
});

export const Default = meta.story({
  render: () => (
    <LinkedCharts>
      <div className="grid max-w-6xl gap-4 lg:grid-cols-2">
        <ChartFrame title="Orders a Day">
          <LineChart
            data={daily}
            x="date"
            series={[{ key: "orders", name: "Orders" }]}
            height={200}
            zoom
          />
        </ChartFrame>
        <ChartFrame title="Problems a Day">
          <LineChart
            data={daily}
            x="date"
            series={[{ key: "problems", name: "Problems", color: 2 }]}
            height={200}
            zoom
          />
        </ChartFrame>
      </div>
    </LinkedCharts>
  ),
});

export const Bars = meta.story({
  name: "Bars and a Line",
  render: () => (
    <LinkedCharts>
      <div className="flex max-w-4xl flex-col gap-4">
        <ChartFrame title="Orders, Last 30 Days">
          <BarChart
            data={daily.slice(-30)}
            x="date"
            series={[{ key: "orders", name: "Orders" }]}
            height={200}
          />
        </ChartFrame>
        <ChartFrame title="Problems, Last 30 Days">
          <LineChart
            data={daily.slice(-30)}
            x="date"
            series={[{ key: "problems", name: "Problems", color: 2 }]}
            height={200}
          />
        </ChartFrame>
      </div>
    </LinkedCharts>
  ),
});
