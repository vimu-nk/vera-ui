import { ChartFrame, SmallMultiples } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { branchSales, branchSeries } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Small Multiples",
  component: SmallMultiples,
  parameters: { layout: "padded" },
  args: { data: [], x: "month" as never, series: [] },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Sales by Branch" footer="In millions of dollars">
      <SmallMultiples data={branchSales} x="month" series={branchSeries} unfinished />
    </ChartFrame>
  ),
});

export const Bars = meta.story({
  name: "Bars, Highest First",
  render: () => (
    <ChartFrame title="Sales by Branch">
      <SmallMultiples
        data={branchSales}
        x="month"
        series={branchSeries}
        shape="bars"
        sort="highest"
        target={60}
      />
    </ChartFrame>
  ),
});
