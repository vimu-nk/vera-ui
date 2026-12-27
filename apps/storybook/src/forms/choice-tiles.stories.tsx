import { Lightning, Moon, Package, Sun, Truck } from "@phosphor-icons/react";
import { ChoiceTiles } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { expectInLine } from "./in-line";

const meta = preview.meta({
  title: "Forms/Choice Tiles",
  component: ChoiceTiles,
  args: {
    label: "Shift Type",
    onValueChange: fn(),
    options: [
      {
        value: "day",
        title: "Day Shift",
        description: "7:00 AM to 3:00 PM",
        icon: Sun,
        meta: "8 slots left",
      },
      {
        value: "evening",
        title: "Evening Shift",
        description: "3:00 PM to 11:00 PM",
        icon: Lightning,
        meta: "3 slots left",
      },
      {
        value: "night",
        title: "Night Shift",
        description: "11:00 PM to 7:00 AM, night allowance",
        icon: Moon,
        meta: "Full",
        disabled: true,
      },
    ],
  },
  render: (args) => (
    <div className="w-[48rem] max-w-full">
      <ChoiceTiles {...args} />
    </div>
  ),
});

export const Single = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const evening = canvas.getByRole("radio", { name: "Evening Shift" });
    await userEvent.click(evening);
    await expect(evening).toBeChecked();
    await expect(evening).toHaveAccessibleDescription("3:00 PM to 11:00 PM");
    await expectInLine(evening.lastElementChild as HTMLElement, canvas.getByText("Evening Shift"));
    await expect(args.onValueChange).toHaveBeenCalledWith("evening");
  },
});

export const Multiple = meta.story({
  args: {
    type: "multiple",
    label: "Delivery Options",
    description: "Choose every option this customer can use.",
    defaultValue: ["standard"],
    columns: 3,
    options: [
      { value: "standard", title: "Standard", description: "2 to 4 working days.", icon: Package },
      {
        value: "express",
        title: "Express",
        description: "Next working day, before 6 pm.",
        icon: Truck,
      },
      {
        value: "same-day",
        title: "Same Day",
        description: "Order by noon, New York only.",
        icon: Lightning,
      },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    const express = canvas.getByRole("checkbox", { name: "Express" });
    await userEvent.click(express);
    await expect(express).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Standard" })).toBeChecked();
    await expectInLine(express.lastElementChild as HTMLElement, canvas.getByText("Express"));
  },
});
