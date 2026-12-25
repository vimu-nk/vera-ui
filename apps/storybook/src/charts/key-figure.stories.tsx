import { CalendarCheck } from "@phosphor-icons/react";
import {
  FormatProvider,
  Icon,
  KeyFigure,
  KeyFigureRow,
  Meter,
  Sparkline,
  TargetBar,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { payroll } from "./data";

const meta = preview.meta({
  title: "Charts and Metrics/Key Figure",
  component: KeyFigure,
  parameters: { layout: "padded" },
  args: {
    label: "Net Pay",
    value: 468_000_000,
    type: "currency",
    compact: true,
    trend: { change: 0.047, comparison: "on last November" },
    className: "max-w-72",
  },
});

export const Default = meta.story({});

export const Row = meta.story({
  name: "Key Figure Row",
  render: () => (
    <FormatProvider>
      <KeyFigureRow label="This Month at a Glance">
        <KeyFigure
          label="Net Pay"
          value={468_000_000}
          type="currency"
          compact
          trend={{ change: 0.047, comparison: "on last November" }}
        >
          <Sparkline
            values={payroll.slice(11, 23).map((row) => row.pay)}
            label="Net Pay Over 12 Months"
            shape="area"
          />
        </KeyFigure>
        <KeyFigure
          label="Employees Paid"
          value={1182}
          note="of 1,240, and 58 are waiting on approvals"
        >
          <Meter value={1182} max={1240} label="Employees Paid" hideLabel />
        </KeyFigure>
        <KeyFigure
          label="Late Payments"
          value={14}
          trend={{ change: -0.3, goodWhen: "down", comparison: "on last month" }}
          help="Payments that reached the bank after the 25th."
        >
          <Sparkline
            values={[31, 28, 33, 26, 24, 27, 22, 25, 21, 24, 20, 14]}
            label="Late Payments Over 12 Months"
            shape="bars"
          />
        </KeyFigure>
        <KeyFigure label="Overtime Cost" value={28_400_000} type="currency" compact>
          <TargetBar
            label="Overtime Cost"
            value={28_400_000}
            target={32_000_000}
            goal="limit"
            format={{ type: "currency", compact: true }}
            hideLabel
          />
        </KeyFigure>
      </KeyFigureRow>
    </FormatProvider>
  ),
});

export const NothingFailedOrLoading = meta.story({
  name: "Zero, No Data, Failed and Loading",
  args: { onRetry: fn() },
  render: ({ onRetry }) => (
    <KeyFigureRow label="Four Different Things">
      <KeyFigure label="Accidents This Year" value={0} note="A real zero" />
      <KeyFigure label="Exam Average" value={null} emptyText="Scores open on January 4" />
      <KeyFigure label="Open Invoices" state="error" onRetry={onRetry} />
      <KeyFigure label="Vehicles in Bay" state="loading" />
    </KeyFigureRow>
  ),
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("0")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Try Again: Open Invoices" }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
});

export const Clickable = meta.story({
  name: "Opens Its Detail",
  args: { onClick: fn() },
  render: ({ onClick }) => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <KeyFigure
        label="Leave Requests"
        icon={<Icon icon={CalendarCheck} size="sm" />}
        value={23}
        note="9 are for next week"
        onClick={onClick}
        help="Requests nobody has answered yet."
      />
      <KeyFigure label="Average Score" value={0.734} type="percent" href="#scores" />
    </div>
  ),
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Leave Requests" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
    await expect(canvas.getByRole("link", { name: "Average Score" })).toBeVisible();
  },
});

export const Sizes = meta.story({
  render: () => (
    <div className="grid gap-4 sm:grid-cols-3">
      <KeyFigure size="sm" label="Small" value={1240} trend={{ change: 0.02 }} />
      <KeyFigure size="md" label="Medium" value={1240} trend={{ change: 0.02 }} />
      <KeyFigure size="lg" label="Large" value={1240} trend={{ change: 0.02 }} />
    </div>
  ),
});

function Counter() {
  const [seats, setSeats] = useState(1284);
  return (
    <button
      type="button"
      onClick={() => setSeats((now) => now + 37)}
      className="cursor-pointer rounded-figure text-start outline-none focus-visible:outline-2 focus-visible:outline-focus"
    >
      <KeyFigure label="Students Checked In" value={seats} live size="lg" note="Press to add 37" />
    </button>
  );
}

export const Live = meta.story({
  name: "Live Number",
  render: () => <Counter />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button"));
    await expect(canvas.getByText("1,321")).toBeInTheDocument();
  },
});
