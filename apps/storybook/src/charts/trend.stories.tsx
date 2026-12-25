import { changeBetween, Trend } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Charts and Metrics/Trend",
  component: Trend,
  args: { change: 0.082, comparison: "on last month" },
});

export const Default = meta.story({});

export const GoodOrBad = meta.story({
  name: "Good News or Bad News",
  render: () => (
    <dl className="grid grid-cols-[10rem_auto] items-center gap-x-6 gap-y-3 type-body-compact-01">
      <dt className="text-text-secondary">Sales</dt>
      <dd>
        <Trend change={0.082} comparison="on last month" />
      </dd>
      <dt className="text-text-secondary">Attendance</dt>
      <dd>
        <Trend change={-0.031} comparison="on last month" />
      </dd>
      <dt className="text-text-secondary">Late Payments</dt>
      <dd>
        <Trend change={-0.24} goodWhen="down" comparison="on last month" />
      </dd>
      <dt className="text-text-secondary">Fuel Used</dt>
      <dd>
        <Trend change={0.12} goodWhen="down" comparison="on last month" />
      </dd>
      <dt className="text-text-secondary">Average Age</dt>
      <dd>
        <Trend change={0.01} goodWhen="neutral" comparison="on last year" />
      </dd>
      <dt className="text-text-secondary">Bays in Use</dt>
      <dd>
        <Trend change={0} comparison="on yesterday" />
      </dd>
      <dt className="text-text-secondary">New Branch</dt>
      <dd>
        <Trend change={changeBetween(42, 0)} />
      </dd>
    </dl>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No Change")).toBeVisible();
    await expect(canvas.getByText("Nothing to compare yet")).toBeVisible();
  },
});

export const Amounts = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <Trend
        change={1_240_000}
        type="currency"
        compact
        comparison="more than planned"
        goodWhen="down"
      />
      <Trend change={-4} type="number" comparison="places since last term" />
      <Trend change={12} type="unit" unit="minute" goodWhen="down" comparison="on the usual wait" />
      <Trend change={0.056} size="sm" comparison="small, for tables" />
    </div>
  ),
});
