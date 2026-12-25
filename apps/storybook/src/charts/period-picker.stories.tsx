import { PeriodPicker } from "@vera-ui/react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Charts and Metrics/Period Picker",
  component: PeriodPicker,
  parameters: { layout: "padded" },
  args: {},
});

export const Default = meta.story({
  args: { today: "2026-12-22", onValueChange: fn() },
  play: async ({ canvas, args }) => {
    // The first 22 days are compared with 22 days, not with all of November.
    await expect(
      canvas.getByRole("button", { name: /Compared With Nov 1\s–\s22, 2026/ }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Next Period" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Previous Period" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      from: "2026-11-01",
      to: "2026-11-30",
      preset: "last-month",
      comparison: "previous",
      compared: { from: "2026-10-01", to: "2026-10-31" },
    });
    await userEvent.click(canvas.getByRole("button", { name: "Next Period" }));
    await userEvent.click(canvas.getByRole("button", { name: /Compared With/ }));
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: "Same Period Last Year" }),
    );
    await expect(
      await canvas.findByRole("button", { name: /Compared With Dec 1\s–\s22, 2025/ }),
    ).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});

export const Open = meta.story({
  args: { today: "2026-12-22" },
  parameters: { docs: { story: { inline: false, height: "460px" } } },
  render: (args) => (
    <div className="min-h-[26rem]">
      <PeriodPicker {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent: user }) => {
    await user.click(canvas.getByRole("button", { name: /^Period:/ }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Last 30 Days" })).toBeVisible());
  },
});

export const WithoutComparison = meta.story({
  name: "Without a Comparison",
  args: { today: "2026-12-22", compare: false, defaultValue: "last-30-days", size: "sm" },
});
