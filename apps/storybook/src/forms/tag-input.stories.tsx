import { Field, TagInput } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Tag Input",
  component: TagInput,
  args: {
    onValueChange: fn(),
    defaultValue: ["Forklift", "First Aid"],
    placeholder: "Add a skill",
  },
  render: (args) => (
    <div className="w-96">
      <Field label="Skills" description="Press Enter or a comma after each one.">
        <TagInput {...args} />
      </Field>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Skills" });
    await userEvent.type(input, "Payroll{enter}Excel,");
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      "Forklift",
      "First Aid",
      "Payroll",
      "Excel",
    ]);
    await userEvent.keyboard("{Backspace}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["Forklift", "First Aid", "Payroll"]);
    await userEvent.click(canvas.getByRole("button", { name: "Remove Forklift" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["First Aid", "Payroll"]);
  },
});

export const Emails = meta.story({
  name: "Email addresses",
  args: {
    defaultValue: ["finance@northwind.example"],
    placeholder: "name@company.com",
    validate: (tag: string) =>
      /^\S+@\S+\.\S+$/.test(tag) ? undefined : `${tag} is not an email address.`,
  },
  render: (args) => (
    <div className="w-96">
      <Field label="Send Report To">
        <TagInput {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Send Report To" }), "kate{enter}");
    await expect(canvas.getByText("kate is not an email address.")).toBeVisible();
  },
});

export const Limit = meta.story({ args: { max: 3 } });
