import { AreaChart, Container } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { energy, payroll, sources, USD } from "./data";

const meta = preview.meta({
  title: "Charts and Metrics/Area Chart",
  component: AreaChart,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <Container className="max-w-4xl">
        <Story />
      </Container>
    ),
  ],
});

export const Default = meta.story({
  render: () => (
    <AreaChart label="Energy by Source" data={energy} x="month" series={sources} unfinished />
  ),
});

export const Percent = meta.story({
  name: "Shares of 100%",
  render: () => (
    <AreaChart
      label="Share of Energy by Source"
      data={energy}
      x="month"
      series={sources}
      layout="percent"
    />
  ),
});

export const OneSeries = meta.story({
  name: "One Series",
  render: () => (
    <AreaChart
      label="Net Pay by Month"
      data={payroll}
      x="month"
      series={[{ key: "pay", name: "Net Pay" }]}
      format={USD}
      unfinished
      curve="smooth"
    />
  ),
});
