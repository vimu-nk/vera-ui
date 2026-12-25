import { Hash, MagnifyingGlass, User } from "@phosphor-icons/react";
import { Field, Icon, TextInput } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Text Input",
  component: TextInput,
  args: { onClear: fn() },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (args) => (
    <div className="w-80">
      <Field label="Full Name">
        <TextInput {...args} />
      </Field>
    </div>
  ),
});

export const Default = meta.story({
  args: { placeholder: "As on the passport", autoComplete: "name" },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Full Name" });
    await userEvent.type(input, "Delia Foster");
    await expect(input).toHaveValue("Delia Foster");
  },
});

export const PrefixAndSuffix = meta.story({
  name: "Prefix and suffix",
  render: () => (
    <div className="flex w-96 flex-col gap-6">
      <Field label="Workspace Address">
        <TextInput prefix="https://" suffix=".vera.app" defaultValue="northwind" />
      </Field>
      <Field label="Vehicle Number">
        <TextInput startIcon={<Icon icon={Hash} />} defaultValue="AOL-2574" />
      </Field>
      <Field label="Manager">
        <TextInput
          startIcon={<Icon icon={User} />}
          endIcon={<Icon icon={MagnifyingGlass} />}
          placeholder="Find a person"
        />
      </Field>
    </div>
  ),
});

export const Clearable = meta.story({
  args: { clearable: true, defaultValue: "Quarterly fuel report" },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Full Name" });
    await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
    await expect(input).toHaveValue("");
    await expect(input).toHaveFocus();
    await expect(args.onClear).toHaveBeenCalled();
    await expect(canvas.queryByRole("button", { name: "Clear" })).toBeNull();
  },
});

export const Loading = meta.story({
  args: { loading: true, defaultValue: "alice.parker" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Full Name" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
  },
});

export const Sizes = meta.story({
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <TextInput size="sm" aria-label="Small" placeholder="Small, 24px" />
      <TextInput size="md" aria-label="Medium" placeholder="Medium, 32px" />
      <TextInput size="lg" aria-label="Large" placeholder="Large, 40px" />
    </div>
  ),
});

export const States = meta.story({
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <Field label="Disabled">
        <TextInput disabled defaultValue="Cannot change" />
      </Field>
      <Field label="Read Only">
        <TextInput readOnly defaultValue="EMP-104233" />
      </Field>
      <Field label="Invalid" error="This ID is already taken.">
        <TextInput defaultValue="EMP-100001" />
      </Field>
    </div>
  ),
});
