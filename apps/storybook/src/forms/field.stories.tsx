import { Envelope } from "@phosphor-icons/react";
import { Field, Icon, TextInput } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Field",
  component: Field,
  args: { label: "Work Email", children: null },
  render: ({ children: _children, ...args }) => (
    <div className="w-80">
      <Field {...args}>
        <TextInput
          type="email"
          placeholder="name@company.com"
          startIcon={<Icon icon={Envelope} />}
        />
      </Field>
    </div>
  ),
});

export const Default = meta.story({
  args: { description: "We send pay stubs and leave approvals here." },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Work Email");
    await expect(input).toHaveAccessibleDescription("We send pay stubs and leave approvals here.");
  },
});

export const Required = meta.story({
  args: { required: true, description: "Use the address on your contract." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Work Email" })).toBeRequired();
  },
});

export const Optional = meta.story({
  args: { label: "Personal Email", optional: true },
});

export const WithError = meta.story({
  name: "With error",
  args: { error: "Enter an email address like name@company.com." },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Work Email");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByText("Enter an email address like name@company.com.")).toBeVisible();
  },
});

export const Disabled = meta.story({
  args: { disabled: true, description: "Set by your administrator." },
});
