import { Slider } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Slider",
  component: Slider,
  args: {
    label: "Shift Length",
    defaultValue: 8,
    min: 4,
    max: 12,
    step: 0.5,
    format: { style: "unit", unit: "hour" },
    onValueChange: fn(),
  },
  render: (args) => (
    <div className="w-96">
      <Slider {...args} />
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const thumb = canvas.getByRole("slider", { name: "Shift Length" });
    thumb.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(8.5);
  },
});

export const WithMarks = meta.story({
  name: "With marks",
  args: {
    label: "Risk Tolerance",
    defaultValue: 50,
    min: 0,
    max: 100,
    step: 25,
    format: undefined,
    marks: [
      { value: 0, label: "Low" },
      { value: 25 },
      { value: 50, label: "Medium" },
      { value: 75 },
      { value: 100, label: "High" },
    ],
  },
});

export const Range = meta.story({
  args: {
    label: "Salary Band",
    defaultValue: [1200, 2400],
    min: 500,
    max: 4000,
    step: 50,
    format: { style: "currency", maximumFractionDigits: 0 },
    inputs: true,
  },
  render: (args) => (
    <div className="w-[36rem] max-w-full">
      <Slider {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("slider", { name: "Minimum" })).toHaveAttribute(
      "aria-valuenow",
      "1200",
    );
    await expect(canvas.getByRole("slider", { name: "Maximum" })).toHaveAttribute(
      "aria-valuenow",
      "2400",
    );
  },
});
