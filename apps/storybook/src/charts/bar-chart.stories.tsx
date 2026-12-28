import { BarChart, Container } from "@vera-ui/react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { writtenOn } from "./chart-text";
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

/** Scores are out of 100, so a bar for 60 fills little more than half of the plot. */
export const UpToAHundred = meta.story({
  render: () => (
    <BarChart
      label="Average Score"
      data={[
        { test: "Test 1", average: 58 },
        { test: "Test 2", average: 60 },
      ]}
      x="test"
      series={[{ key: "average", name: "Average" }]}
      showValues={false}
      max={100}
    />
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(writtenOn(canvasElement)).toContain("100"));
  },
});

/** The first series has nothing for Q2. The quarters keep their order. */
export const NamesKeepTheirPlace = meta.story({
  render: () => (
    <BarChart
      label="Scores"
      data={[
        { quarter: "Q1", you: 71, average: 68 },
        { quarter: "Q2", you: null, average: 74 },
        { quarter: "Q3", you: 80, average: 70 },
      ]}
      x="quarter"
      series={[
        { key: "you", name: "You" },
        { key: "average", name: "Average" },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(writtenOn(canvasElement).filter((text) => text.startsWith("Q"))).toEqual([
        "Q1",
        "Q2",
        "Q3",
      ]),
    );
  },
});
