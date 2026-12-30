import { Field, TimeInput } from "@vera-ui/react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Time Input",
  component: TimeInput,
  args: { onValueChange: fn() },
  render: (args) => (
    <Field label="Shift Start">
      <TimeInput {...args} />
    </Field>
  ),
});

export const TwentyFourHour = meta.story({
  name: "24-hour",
  args: { hourCycle: 24 },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Shift Start" });
    await userEvent.type(input, "730");
    await userEvent.tab();
    await expect(input).toHaveValue("07:30");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("07:30");
  },
});

export const TwelveHour = meta.story({
  name: "12-hour",
  args: { hourCycle: 12, defaultValue: "14:30" },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Shift Start" });
    await expect(input).toHaveValue("2:30");
    // Room for "12:30" and no more. It once kept 50 px.
    if (CSS.supports("field-sizing", "content"))
      await expect(input.getBoundingClientRect().width).toBeLessThan(42);
    await expect(canvas.getByRole("button", { name: "PM" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: "AM" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("02:30");
  },
});

export const Invalid = meta.story({
  name: "Typed time not valid",
  args: { hourCycle: 24, defaultValue: "07:30" },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Shift Start" });
    await userEvent.clear(input);
    await userEvent.type(input, "25:00");
    await userEvent.tab();
    await expect(input).toHaveValue("25:00");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);
    await waitFor(() => expect(canvas.getByText("Enter a time like 14:30.")).toBeVisible());
  },
});

export const PickFromList = meta.story({
  name: "Pick from list",
  args: { hourCycle: 12, defaultValue: "09:10", listStart: "06:00", listEnd: "22:00" },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Choose Time" }));
    const list = await screen.findByRole("menu", { name: "Choose Time" });
    await waitFor(() => expect(list).toBeVisible());
    // 9:10 AM is between steps, so the list opens on the nearest one.
    await expect(screen.getByRole("menuitemradio", { name: "9:00 AM" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await userEvent.click(screen.getByRole("menuitemradio", { name: "1:30 PM" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("13:30");
    await expect(canvas.getByRole("textbox", { name: "Shift Start" })).toHaveValue("1:30");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});
