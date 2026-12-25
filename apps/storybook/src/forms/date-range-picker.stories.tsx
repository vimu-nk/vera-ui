import { DateRangePicker, Field } from "@vera-ui/react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Date Range Picker",
  component: DateRangePicker,
  args: { onValueChange: fn(), "aria-label": "Report Period" },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Report Period/ }));
    await waitFor(() => expect(screen.getByRole("dialog")).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Last 7 Days" }));
    await expect(screen.getByRole("button", { name: "Last 7 Days" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: /^Report Period/ })).toHaveTextContent(
        "Last 7 Days",
      ),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});

export const WithValue = meta.story({
  name: "With a range",
  args: { defaultValue: { from: new Date(2026, 10, 3), to: new Date(2026, 11, 19) } },
});

export const NoPresets = meta.story({
  name: "Without presets",
  args: { presets: [], defaultValue: { from: new Date(2026, 11, 8), to: new Date(2026, 11, 12) } },
});

export const InAFilterBar = meta.story({
  name: "In a filter bar",
  render: (args) => (
    <div className="flex flex-wrap items-end gap-4">
      <Field label="Period">
        <DateRangePicker {...args} />
      </Field>
    </div>
  ),
});
