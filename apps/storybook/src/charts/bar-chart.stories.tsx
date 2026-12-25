import { BarChart, Container } from "@vera-ui/react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { bays, cash, exams, payThisYear, spending, USD } from "./data";

const meta = preview.meta({
  title: "Charts and Metrics/Bar Chart",
  component: BarChart,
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
    <BarChart
      label="Net Pay by Month"
      data={payThisYear}
      x="month"
      series={[{ key: "pay", name: "Net Pay" }]}
      format={USD}
      unfinished
      references={[{ label: "Budget", at: 450_000_000 }]}
    />
  ),
});

export const LongNames = meta.story({
  name: "Long Names Lie Down",
  render: () => (
    <BarChart
      label="Spending by Department"
      data={spending}
      x="department"
      series={[{ key: "spent", name: "Spent" }]}
      format={USD}
      highlight={(row) => row.department === "Vehicle Maintenance"}
      references={[{ label: "Average", at: "average" }]}
      direction="rows"
    />
  ),
});

export const SideBySide = meta.story({
  name: "Side by Side",
  render: () => (
    <BarChart
      label="Bays in Use by Shift"
      data={bays}
      x="day"
      xLabel="Day"
      series={[
        { key: "morning", name: "Morning" },
        { key: "evening", name: "Evening" },
      ]}
    />
  ),
});

const results = [
  { key: "passed", name: "Passed", color: 1 },
  { key: "failed", name: "Failed", color: 2 },
  { key: "absent", name: "Absent", color: "other" },
] as const;

export const Stacked = meta.story({
  render: () => (
    <BarChart
      label="Exam Results by Subject"
      data={exams}
      x="subject"
      xLabel="Subject"
      series={results}
      layout="stacked"
    />
  ),
});

export const Percent = meta.story({
  name: "Shares of 100%",
  render: () => (
    <BarChart
      label="Share of Results by Subject"
      data={exams}
      x="subject"
      xLabel="Subject"
      series={results}
      layout="percent"
      direction="rows"
    />
  ),
});

export const BelowZero = meta.story({
  name: "Above and Below Zero",
  render: () => (
    <BarChart
      label="Net Cash by Month"
      data={cash}
      x="month"
      series={[{ key: "net", name: "Net Cash" }]}
      format={USD}
    />
  ),
});

const opened = fn();

export const Clickable = meta.story({
  name: "Bars That Open",
  render: () => (
    <BarChart
      label="Net Pay by Month"
      data={payThisYear}
      x="month"
      series={[{ key: "pay", name: "Net Pay" }]}
      format={USD}
      onSelect={opened}
    />
  ),
  play: async ({ canvas }) => {
    opened.mockClear();
    const chart = canvas.getByLabelText("Net Pay by Month");
    chart.focus();
    await userEvent.keyboard("{Home}{Enter}");
    await expect(opened).toHaveBeenCalledWith(payThisYear[0], "pay");
    chart.blur();
  },
});
