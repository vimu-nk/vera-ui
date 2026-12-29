import { Kanban, ListBullets, MapTrifold } from "@phosphor-icons/react";
import { SegmentedControl } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Actions/Segmented Control",
  component: SegmentedControl,
  args: {
    "aria-label": "Time Range",
    options: [
      { value: "day", label: "Day" },
      { value: "week", label: "Week" },
      { value: "month", label: "Month" },
      { value: "quarter", label: "Quarter" },
    ],
    defaultValue: "week",
    onValueChange: fn(),
  },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const month = canvas.getByRole("radio", { name: "Month" });
    await userEvent.click(month);
    await expect(month).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Week" })).not.toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledWith("month");
    // Pressing the chosen option again keeps it chosen.
    await userEvent.click(month);
    await expect(month).toBeChecked();
  },
});

export const WithCounts = meta.story({
  name: "With counts",
  args: {
    "aria-label": "Request Status",
    options: [
      { value: "all", label: "All", count: 128 },
      { value: "open", label: "Open", count: 23 },
      { value: "overdue", label: "Overdue", count: 4 },
      { value: "closed", label: "Closed", count: 101 },
    ],
    defaultValue: "open",
  },
});

export const WithIcons = meta.story({
  name: "With icons",
  args: {
    "aria-label": "View",
    options: [
      { value: "list", label: "List", icon: ListBullets },
      { value: "board", label: "Board", icon: Kanban },
      { value: "map", label: "Map", icon: MapTrifold },
    ],
    defaultValue: "board",
  },
});

export const IconOnly = meta.story({
  name: "Icon only",
  args: {
    "aria-label": "View",
    iconOnly: true,
    options: [
      { value: "list", label: "List", icon: ListBullets },
      { value: "board", label: "Board", icon: Kanban },
      { value: "map", label: "Map", icon: MapTrifold },
    ],
    defaultValue: "list",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "List" })).toBeChecked();
  },
});

export const FullWidth = meta.story({
  name: "Full width (phones)",
  args: { fullWidth: true },
  render: (args) => (
    <div className="w-80">
      <SegmentedControl {...args} />
    </div>
  ),
});

export const Keyboard = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Week" })).toHaveFocus();
    // Arrow keys move and choose, as in any radio group.
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("radio", { name: "Month" })).toHaveFocus();
    await expect(canvas.getByRole("radio", { name: "Month" })).toBeChecked();
  },
});

/** A column stretches what is in it. The control stays as wide as its options. */
export const InAColumn = meta.story({
  name: "In a Column",
  render: (args) => (
    <div className="flex w-96 flex-col gap-4">
      <SegmentedControl {...args} />
      <p className="type-body-01 text-text-secondary">Hours worked this week</p>
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByRole("radiogroup").getBoundingClientRect();
    const last = canvas.getByRole("radio", { name: "Quarter" }).getBoundingClientRect();
    await expect(box.right - last.right).toBeLessThan(5);
  },
});
