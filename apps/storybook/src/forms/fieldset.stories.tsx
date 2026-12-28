import { Avatar, Button, Field, Fieldset, NumberInput, Select, TextInput } from "@vera-ui/react";
import { expect, within } from "storybook/test";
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

/** One answer with several controls lines up with the fields around it. */
export const LikeAField = meta.story({
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Field label="Name" optional>
        <TextInput defaultValue="Nicole Parker" />
      </Field>
      <Fieldset legend="Photo" size="field" optional>
        <div className="flex items-center gap-3">
          <Avatar name="Nicole Parker" size="xl" decorative />
          <Button variant="secondary">Change</Button>
          <Button variant="ghost">Remove</Button>
        </div>
      </Fieldset>
      <Fieldset legend="Break" size="field" description="Counted as working time.">
        <div className="flex items-center gap-2">
          <NumberInput aria-label="Hours" defaultValue={1} suffix="hr" />
          <NumberInput aria-label="Minutes" defaultValue={30} suffix="min" />
        </div>
      </Fieldset>
    </div>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Photo (Optional)" });
    const legend = getComputedStyle(within(group).getByText("Photo"));
    const label = getComputedStyle(canvas.getByText("Name"));
    await expect([legend.fontSize, legend.fontWeight]).toEqual([label.fontSize, label.fontWeight]);
  },
});

export const Disabled = meta.story({ args: { disabled: true } });
