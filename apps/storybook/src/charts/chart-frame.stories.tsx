import { BarChart, Button, ChartFrame, DonutChart, LineChart } from "@vera-ui/react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { attendance, branches, payroll, payThisYear, USD } from "./data";

const meta = preview.meta({
  title: "Charts and Metrics/Chart Frame",
  component: ChartFrame,
  parameters: { layout: "padded" },
  args: { title: "Net Pay by Month", children: null },
});
const pay = [{ key: "pay", name: "Net Pay" }] as const;

export const Default = meta.story({
  render: () => (
    <ChartFrame
      title="Net Pay by Month"
      help="Gross pay after tax and deductions, for everyone paid in the month."
      footer="From Payroll, updated every night"
    >
      <LineChart data={payroll} x="month" series={pay} format={USD} unfinished />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/^Up 18% since January 2025, highest in October 2026 at \$472m\.$/i),
    ).toBeVisible();
    const table = canvas.getByRole("button", { name: "Show Table" });
    await userEvent.click(table);
    await expect(canvas.getByRole("rowheader", { name: "October 2026" })).toBeInTheDocument();
    await userEvent.click(table);
    await userEvent.unhover(table);
  },
});

export const Measure = meta.story({
  name: "Measure Between Two Points",
  render: () => (
    <ChartFrame title="Attendance by Branch">
      <LineChart
        data={attendance}
        x="month"
        series={branches}
        format={{ type: "percent", decimals: 1 }}
      />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Measure" }));
    await expect(canvas.getByText(/Pick two points/)).toBeVisible();
    const chart = canvas.getByLabelText("Attendance by Branch", { selector: "svg" });
    chart.focus();
    await userEvent.keyboard("{Home}{Enter}{End}{Enter}");
    await waitFor(() => expect(canvas.getByText(/10 months/)).toBeVisible());
    chart.blur();
  },
});

export const FullScreen = meta.story({
  name: "Full Screen",
  render: () => (
    <ChartFrame title="Net Pay This Year">
      <BarChart data={payThisYear} x="month" series={pay} format={USD} unfinished />
    </ChartFrame>
  ),
  play: async ({ canvas, viewMode }) => {
    if (viewMode === "docs") return;
    await userEvent.click(canvas.getByRole("button", { name: "Full Screen" }));
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toBeVisible());
    await Promise.all(dialog.getAnimations().map((each) => each.finished));
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
});

export const States = meta.story({
  name: "Loading, Empty, No Match and Failed",
  args: { onRetry: fn(), onClearFilters: fn() },
  render: ({ onRetry, onClearFilters }) => (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartFrame title="Loading" state="loading" height={200}>
        {null}
      </ChartFrame>
      <ChartFrame title="Nothing Yet" state="empty" height={200}>
        {null}
      </ChartFrame>
      <ChartFrame title="No Match" state="no-match" height={200} onClearFilters={onClearFilters}>
        {null}
      </ChartFrame>
      <ChartFrame title="Failed" state="error" onRetry={onRetry} height={200}>
        {null}
      </ChartFrame>
    </div>
  ),
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Clear Filters" }));
    await userEvent.click(canvas.getByRole("button", { name: "Try Again" }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
});

export const PartOfTheData = meta.story({
  name: "Part of the Data Is Missing",
  render: () => (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <ChartFrame
        title="Attendance by Branch"
        notice="Albany did not send July. Its line has a gap there."
        takeaway="All three branches ended the year above where they started."
        actions={
          <Button variant="ghost" size="sm">
            This Year
          </Button>
        }
      >
        <LineChart
          data={attendance}
          x="month"
          series={branches}
          format={{ type: "percent", decimals: 1 }}
        />
      </ChartFrame>
      <ChartFrame title="Headcount by Contract">
        <DonutChart
          totalLabel="People"
          slices={[
            { label: "Permanent", value: 842 },
            { label: "Temporary", value: 214 },
            { label: "Casual", value: 126 },
            { label: "Interns", value: 58 },
          ]}
        />
      </ChartFrame>
    </div>
  ),
});
