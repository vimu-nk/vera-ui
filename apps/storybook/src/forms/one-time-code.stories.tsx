import { Field, OneTimeCode } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/One-Time Code",
  component: OneTimeCode,
  args: { onValueComplete: fn(), groupSize: 3 },
  render: (args) => (
    <Field label="Verification Code" description="We sent a six-digit code to +44 7700 *** 452.">
      <OneTimeCode {...args} />
    </Field>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const first = canvas.getByRole("textbox", { name: "Verification Code" });
    await userEvent.click(first);
    await userEvent.keyboard("482913");
    await expect(args.onValueComplete).toHaveBeenCalledWith("482913", expect.anything());
    await expect(canvas.getByRole("textbox", { name: "Character 6 of 6" })).toHaveValue("3");
  },
});

export const Large = meta.story({ args: { size: "lg" } });

export const Pin = meta.story({
  name: "Four-digit PIN",
  args: { length: 4, groupSize: undefined, mask: true },
  render: (args) => (
    <Field label="Card PIN" description="The four digits you use at the cafeteria register.">
      <OneTimeCode {...args} />
    </Field>
  ),
});

export const Masked = meta.story({ args: { mask: true } });
