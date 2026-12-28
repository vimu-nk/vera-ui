import { Container, FormatProvider, LineChart } from "@vera-ui/react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { writtenOn } from "./chart-text";
import { attendance, branches, payroll, queue, USD, water } from "./data";

const meta = preview.meta({
  title: "Charts and Metrics/Line Chart",
  component: LineChart,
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
    <LineChart
      label="Net Pay by Month"
      data={payroll}
      x="month"
      series={[{ key: "pay", name: "Net Pay" }]}
      format={USD}
      unfinished
    />
  ),
  play: async ({ canvas }) => {
    const chart = canvas.getByLabelText("Net Pay by Month");
    chart.focus();
    await userEvent.keyboard("{End}");
    const tip = () => document.querySelector(".ts-chart-tooltip");
    await waitFor(() => expect(tip()).toHaveTextContent(/December 2026.*So Far.*\$291,000,000/));
    // The headline stays on the last finished month while the tooltip moves.
    const headline = canvas.getByText(/November 2026 · Down 0.8% on October/);
    await expect(headline).toBeInTheDocument();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await waitFor(() => expect(tip()).toHaveTextContent(/October 2026/));
    await expect(tip()).not.toHaveTextContent("So Far");
    await expect(headline).toBeInTheDocument();
    chart.blur();
  },
});

export const SeveralLines = meta.story({
  name: "Several Lines and a Gap",
  render: () => (
    <LineChart
      label="Attendance by Branch"
      data={attendance}
      x="month"
      series={branches}
      format={{ type: "percent", decimals: 1 }}
      references={[{ label: "Target", at: 0.93 }]}
    />
  ),
  play: async ({ canvas }) => {
    const key = within(canvas.getByRole("list", { name: "Attendance by Branch, Series" }));
    const albany = key.getByRole("button", { name: "Albany" });
    await userEvent.click(albany);
    await expect(albany).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(key.getByRole("button", { name: "Baltimore" }));
    // The last one stays.
    await userEvent.click(key.getByRole("button", { name: "New York" }));
    await expect(key.getByRole("button", { name: "New York" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(albany);
    await userEvent.click(key.getByRole("button", { name: "Baltimore" }));
    await userEvent.unhover(albany);
  },
});

export const Forecast = meta.story({
  render: () => (
    <LineChart
      label="Water Tank Level"
      data={water}
      x="date"
      series={[{ key: "level", name: "Level" }]}
      format={{ type: "unit", unit: "liter" }}
      forecastFrom="2026-12-22"
      likely={["low", "high"]}
      references={[{ label: "Order Water", at: 40, tone: "danger" }]}
      curve="smooth"
    />
  ),
});

export const Hours = meta.story({
  name: "Hours in One Place",
  render: () => (
    <FormatProvider timeZone="America/New_York">
      <LineChart
        label="Support Requests Waiting"
        data={queue}
        x="at"
        series={[{ key: "waiting", name: "Waiting" }]}
        references={[{ label: "Normal", from: 0, to: 15 }]}
        curve="step"
        fromZero
      />
    </FormatProvider>
  ),
  play: async ({ canvas }) => {
    // Midnight in New York, whatever the zone of the computer that runs this.
    await expect(
      canvas.getByRole("rowheader", { name: "December 21, 2026 at 12:00 AM (UTC-5)" }),
    ).toBeInTheDocument();
  },
});

/** Scores are out of 100, whatever the best one is. */
export const UpToAHundred = meta.story({
  render: () => (
    <LineChart
      label="Average Score"
      data={[
        { test: "Test 1", average: 58 },
        { test: "Test 2", average: 61 },
        { test: "Test 3", average: 66 },
      ]}
      x="test"
      series={[{ key: "average", name: "Average" }]}
      fromZero
      max={100}
    />
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(writtenOn(canvasElement)).toContain("100"));
    await expect(writtenOn(canvasElement)).toContain("0");
    await expect(writtenOn(canvasElement)).not.toContain("120");
  },
});

/** Test B has no result and no likely range yet. It keeps its place, with a gap. */
export const NamesKeepTheirPlace = meta.story({
  render: () => (
    <LineChart
      label="Scores"
      data={[
        { test: "Test A", average: 58, low: 31, high: 82 },
        { test: "Test B", average: null, low: null, high: null },
        { test: "Test C", average: 66, low: 40, high: 97 },
      ]}
      x="test"
      series={[{ key: "average", name: "Average" }]}
      likely={["low", "high"]}
    />
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(writtenOn(canvasElement).filter((text) => text.startsWith("Test"))).toEqual([
        "Test A",
        "Test B",
        "Test C",
      ]),
    );
  },
});
