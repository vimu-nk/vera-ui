import { RadioGroup } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { expectInLine } from "./in-line";

const meta = preview.meta({
  title: "Forms/Radio Group",
  component: RadioGroup,
  args: {
    label: "Pay Frequency",
    options: [
      { value: "weekly", label: "Weekly" },
      { value: "every two weeks", label: "Every Two Weeks" },
      { value: "monthly", label: "Monthly" },
    ],
    defaultValue: "monthly",
    onValueChange: fn(),
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const monthly = canvas.getByRole("radio", { name: "Monthly" });
    await expect(monthly).toBeChecked();
    await expectInLine(monthly, canvas.getByText("Monthly"));
    await userEvent.click(canvas.getByText("Weekly"));
    await expect(canvas.getByRole("radio", { name: "Weekly" })).toBeChecked();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("radio", { name: "Every Two Weeks" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("every two weeks", expect.anything());
  },
});

export const Horizontal = meta.story({ args: { orientation: "horizontal" } });

export const WithDescriptions = meta.story({
  name: "With descriptions",
  args: {
    label: "Approval Route",
    defaultValue: "manager",
    options: [
      {
        value: "manager",
        label: "Line Manager",
        description: "Fastest. Most requests are approved within a day.",
      },
      { value: "finance", label: "Finance Team", description: "For spend over $5,000." },
      { value: "board", label: "Board", description: "Capital projects only.", disabled: true },
    ],
  },
});

export const WithError = meta.story({
  name: "With error",
  args: { defaultValue: undefined, error: "Choose how often staff are paid." },
});
