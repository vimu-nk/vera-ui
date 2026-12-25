import { Container, FormatProvider, LineChart } from "@vera-ui/react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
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
    await waitFor(() => expect(canvas.getByText("December 2026, So Far")).toBeInTheDocument());
    // Screen readers hear the same from the tooltip, which only they can reach.
    const tip = document.querySelector(".ts-chart-tooltip") as HTMLElement;
    await expect(tip).toHaveTextContent("December 2026, So Far");
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() =>
      expect(canvas.getByText(/November 2026 · Down 0.8% on October/)).toBeInTheDocument(),
    );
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
