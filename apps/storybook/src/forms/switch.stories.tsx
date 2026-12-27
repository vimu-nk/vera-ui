import { Switch } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { expectInLine } from "./in-line";

const meta = preview.meta({
  title: "Forms/Switch",
  component: Switch,
  args: { label: "Overtime Alerts", onCheckedChange: fn() },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md"] } },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const control = canvas.getByRole("switch", { name: "Overtime Alerts" });
    await userEvent.click(control);
    await expect(control).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  },
});

export const SettingsList = meta.story({
  name: "Settings list",
  render: () => (
    <div className="flex w-96 flex-col divide-y divide-border-subtle-01 rounded-container border border-border-subtle-01 bg-layer-01">
      {[
        {
          label: "Two-Step Sign-In",
          description: "Ask for a code from your phone at sign-in.",
          on: true,
        },
        { label: "Low Fuel Warnings", description: "Alert drivers below 15% fuel.", on: true },
        { label: "Weekly Digest", description: "A summary of KPIs every Monday.", on: false },
      ].map((item) => (
        <div key={item.label} className="px-4 py-3">
          <Switch
            label={item.label}
            description={item.description}
            defaultChecked={item.on}
            labelPosition="start"
          />
        </div>
      ))}
    </div>
  ),
});

export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <Switch size="sm" label="Small" defaultChecked />
      <Switch size="md" label="Medium" defaultChecked />
      <Switch label="Disabled" disabled />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ["Small", "Medium"])
      await expectInLine(canvas.getByRole("switch", { name }), canvas.getByText(name));
  },
});
