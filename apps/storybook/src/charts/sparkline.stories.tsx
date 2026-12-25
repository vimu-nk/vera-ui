import { Sparkline } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { payroll } from "./data";

// The last month is not over, so only the bars show it, drawn as unfinished.
const all = payroll.map((row) => row.pay);
const values = all.slice(0, -1);
const meta = preview.meta({
  title: "Charts and Metrics/Sparkline",
  component: Sparkline,
  args: { label: "Net Pay Over Two Years", values, width: 160, height: 40 },
});

export const Default = meta.story({});

export const Shapes = meta.story({
  render: () => (
    <dl className="grid grid-cols-[8rem_auto] items-center gap-x-6 gap-y-5 type-body-compact-01 [&_dt]:text-text-secondary">
      <dt>Line</dt>
      <dd>
        <Sparkline label="Net Pay" values={values} width={200} />
      </dd>
      <dt>Area</dt>
      <dd>
        <Sparkline label="Net Pay" values={values} width={200} shape="area" />
      </dd>
      <dt>Bars</dt>
      <dd>
        <Sparkline label="Net Pay" values={all.slice(12)} width={200} shape="bars" unfinished />
      </dd>
      <dt>Win or Loss</dt>
      <dd>
        <Sparkline
          label="Months in Profit"
          values={[1, 1, -1, 1, 1, 1, -1, -1, 1, 1, 1, 1]}
          width={200}
          height={24}
          shape="win-loss"
        />
      </dd>
      <dt>With a Target</dt>
      <dd>
        <Sparkline
          label="Attendance"
          values={[91, 92, 90, 93, 95, 94, 96]}
          target={93}
          width={200}
          tone="success"
        />
      </dd>
      <dt>With a Gap</dt>
      <dd>
        <Sparkline label="Readings" values={[12, 14, 13, null, null, 17, 16, 19]} width={200} />
      </dd>
    </dl>
  ),
});
