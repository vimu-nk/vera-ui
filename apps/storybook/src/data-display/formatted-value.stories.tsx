import {
  FormatProvider,
  FormattedValue,
  formatValue,
  SegmentedControl,
  type UnitSystem,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Data Display/Formatted Value",
  component: FormattedValue,
  args: { value: 12485, type: "currency", currency: "USD" },
});

export const Default = meta.story({
  play: async () => {
    // Without a currency the amount is still there. Before, the whole page was gone.
    await expect(formatValue(1200, { type: "currency", locale: "en-US" })).toBe("1,200");
  },
});

export const Kinds = meta.story({
  render: () => (
    <FormatProvider currency="USD">
      <dl className="grid grid-cols-[12rem_10rem] gap-x-6 gap-y-2 type-body-compact-01 [&_dd]:text-end">
        <dt className="text-text-secondary">Net Pay</dt>
        <dd>
          <FormattedValue value={1842.5} type="currency" />
        </dd>
        <dt className="text-text-secondary">Loan Balance</dt>
        <dd>
          <FormattedValue value={-420} type="currency" accounting />
        </dd>
        <dt className="text-text-secondary">Revenue This Year</dt>
        <dd>
          <FormattedValue value={128_400_000} type="currency" compact />
        </dd>
        <dt className="text-text-secondary">Attendance</dt>
        <dd>
          <FormattedValue value={0.9425} type="percent" decimals={1} />
        </dd>
        <dt className="text-text-secondary">Change From Last Month</dt>
        <dd>
          <FormattedValue value={0.034} type="percent" signed decimals={1} />
        </dd>
        <dt className="text-text-secondary">Students</dt>
        <dd>
          <FormattedValue value={1240} />
        </dd>
        <dt className="text-text-secondary">Late Days</dt>
        <dd>
          <FormattedValue value={0} />
        </dd>
        <dt className="text-text-secondary">Bonus</dt>
        <dd>
          <FormattedValue value={null} type="currency" />
        </dd>
      </dl>
    </FormatProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Not set")).toBeInTheDocument();
    await expect(canvas.getByText("0")).toBeVisible();
  },
});

function Units() {
  const [units, setUnits] = useState<UnitSystem>("metric");
  return (
    <FormatProvider units={units}>
      <div className="flex w-72 flex-col gap-4">
        <SegmentedControl
          aria-label="Units"
          value={units}
          onValueChange={(next) => setUnits(next as UnitSystem)}
          options={[
            { value: "metric", label: "Metric" },
            { value: "imperial", label: "Imperial" },
          ]}
        />
        <dl className="grid grid-cols-2 gap-y-2 type-body-compact-01 [&_dd]:text-end">
          <dt className="text-text-secondary">Distance Driven</dt>
          <dd>
            <FormattedValue value={18420} type="unit" unit="kilometer" />
          </dd>
          <dt className="text-text-secondary">Load</dt>
          <dd>
            <FormattedValue value={860} type="unit" unit="kilogram" decimals={0} />
          </dd>
          <dt className="text-text-secondary">Cold Room</dt>
          <dd>
            <FormattedValue value={-4} type="unit" unit="celsius" />
          </dd>
        </dl>
      </div>
    </FormatProvider>
  );
}
/** Values are kept in metric. One provider switches every number on the page. */
export const SwitchUnits = meta.story({
  render: () => <Units />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Imperial" }));
    await expect(canvas.getByText("24.8")).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Metric" }));
  },
});
