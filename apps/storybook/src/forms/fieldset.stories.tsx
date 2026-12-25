import { Field, Fieldset, Select, TextInput } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Fieldset",
  component: Fieldset,
  args: { legend: "Home Address", description: "Where we mail tax documents.", children: null },
  render: ({ children: _children, ...args }) => (
    <Fieldset {...args} className="w-96">
      <Field label="Street" required>
        <TextInput autoComplete="address-line1" placeholder="42 Baltimore Road" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="City" required>
          <TextInput autoComplete="address-level2" placeholder="New York" />
        </Field>
        <Field label="ZIP Code">
          <TextInput autoComplete="postal-code" width={8} placeholder="10011" />
        </Field>
      </div>
      <Field label="Country">
        <Select
          defaultValue="us"
          items={[
            { value: "us", label: "United States" },
            { value: "ca", label: "Canada" },
            { value: "gb", label: "United Kingdom" },
          ]}
        />
      </Field>
    </Fieldset>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Home Address" })).toHaveAccessibleDescription(
      "Where we mail tax documents.",
    );
  },
});

export const Disabled = meta.story({ args: { disabled: true } });
