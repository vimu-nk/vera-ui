import { Meter } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Charts and Metrics/Meter",
  component: Meter,
  args: { label: "Storage Used", value: 64, className: "w-80" },
});
const limits = [
  { from: 75, tone: "warning", label: "Filling Up" },
  { from: 90, tone: "danger", label: "Almost Full" },
] as const;

export const Default = meta.story({});

export const Limits = meta.story({
  name: "Limits That Mean Something",
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <Meter label="Finance Folder" value={41} limits={limits} />
      <Meter label="Photos" value={82} limits={limits} />
      <Meter
        label="Pay Stub Archive"
        value={96}
        limits={limits}
        description="Uploads stop when it is full."
      />
      <Meter
        label="Battery of Scanner 12"
        value={14}
        limits={[{ below: 20, tone: "danger", label: "Charge Soon" }]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Almost Full")).toBeVisible();
    await expect(canvas.getByText("Charge Soon")).toBeVisible();
  },
});

const LOOKS = [
  ["solid", "Solid"],
  ["chips", "Chips"],
  ["upright-chips", "Upright Chips"],
] as const;

export const Appearance = meta.story({
  render: () => (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-3">
      {(["sm", "md", "lg"] as const).map((size) =>
        LOOKS.map(([appearance, name]) => (
          <Meter
            key={`${size}${appearance}`}
            label={name}
            value={62}
            appearance={appearance}
            size={size}
          />
        )),
      )}
    </div>
  ),
});

/** Give the number of chips when each one stands for something people count. */
export const OneChipEach = meta.story({
  name: "One Chip for Each",
  render: () => (
    <div className="flex w-80 flex-col gap-7">
      <Meter
        label="Loading Bays in Use"
        value={9}
        max={12}
        chips={12}
        valueText="9 of 12"
        size="lg"
      />
      <Meter
        label="Vacation Taken"
        value={13.5}
        max={24}
        chips={24}
        appearance="upright-chips"
        valueText="13.5 of 24 days"
        size="lg"
      />
      <Meter
        label="Reefer Plugs, Yard Block C"
        value={29}
        max={30}
        chips={30}
        appearance="upright-chips"
        valueText="29 of 30"
        limits={[{ from: 28, tone: "danger", label: "Almost Full" }]}
      />
    </div>
  ),
});

export const OwnWords = meta.story({
  name: "In Its Own Words",
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <Meter label="Vacation" value={18} max={24} valueText="18 of 24 days" />
      <Meter
        label="Water Tank 2"
        value={7400}
        max={12000}
        format={{ type: "unit", unit: "liter" }}
        appearance="upright-chips"
        size="lg"
      />
    </div>
  ),
});
