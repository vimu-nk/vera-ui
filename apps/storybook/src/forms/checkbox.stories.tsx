import { Checkbox, CheckboxGroup } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { expectInLine } from "./in-line";

const meta = preview.meta({
  title: "Forms/Checkbox",
  component: Checkbox,
  args: { label: "Email Me When a Pay Stub Is Ready", onCheckedChange: fn() },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const box = canvas.getByRole("checkbox", { name: "Email Me When a Pay Stub Is Ready" });
    await userEvent.click(canvas.getByText("Email Me When a Pay Stub Is Ready"));
    await expect(box).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  },
});

export const WithDescription = meta.story({
  name: "With description",
  args: {
    label: "Share Results With Parents",
    description: "Parents see scores once the exam board publishes them.",
    defaultChecked: true,
  },
  play: async ({ canvas }) =>
    expectInLine(canvas.getByRole("checkbox"), canvas.getByText("Share Results With Parents")),
});

export const States = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <Checkbox label="Unchecked" />
      <Checkbox label="Checked" defaultChecked />
      <Checkbox label="Some Selected" indeterminate />
      <Checkbox label="Disabled" disabled />
      <Checkbox label="Disabled and Checked" disabled defaultChecked />
      <Checkbox aria-label="Select row INV-2291" />
    </div>
  ),
});

const days = [
  { value: "mon", label: "Monday" },
  { value: "tue", label: "Tuesday" },
  { value: "wed", label: "Wednesday" },
  { value: "thu", label: "Thursday" },
  { value: "fri", label: "Friday" },
];

export const Group = meta.story({
  render: () => (
    <CheckboxGroup
      label="Working Days"
      description="Days the bay is open for bookings."
      options={days}
      defaultValue={["mon", "tue"]}
      selectAll
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const all = canvas.getByRole("checkbox", { name: "Select All" });
    await expect(all).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(canvas.getByText("Select All"));
    for (const day of days)
      await expect(canvas.getByRole("checkbox", { name: day.label })).toBeChecked();
  },
});

export const GroupWithError = meta.story({
  name: "Group with error",
  render: () => (
    <CheckboxGroup
      label="Exam Subjects"
      options={[
        { value: "math", label: "Math" },
        { value: "physics", label: "Physics" },
        { value: "chemistry", label: "Chemistry", description: "Lab fee applies." },
      ]}
      orientation="horizontal"
      error="Choose at least one subject."
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Exam Subjects" })).toHaveAccessibleDescription(
      "Choose at least one subject.",
    );
  },
});
