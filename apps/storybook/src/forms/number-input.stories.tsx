import { Field, NumberInput } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Number Input",
  component: NumberInput,
  args: { onValueChange: fn() },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (args) => (
    <div className="w-64">
      <Field label="Load Weight">
        <NumberInput width={9} {...args} />
      </Field>
    </div>
  ),
});

export const WithUnit = meta.story({
  name: "With unit",
  args: { unit: "kilogram", defaultValue: 1250, min: 0, max: 30000, step: 50 },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Load Weight" });
    await expect(input).toHaveValue("1,250 kg");
    await userEvent.click(canvas.getByRole("button", { name: "Increase" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(1300, expect.anything());
  },
});

export const Currency = meta.story({
  render: () => (
    <div className="flex w-64 flex-col gap-6">
      <Field label="Monthly Salary">
        <NumberInput
          defaultValue={1850}
          steppers={false}
          width={12}
          format={{ style: "currency", maximumFractionDigits: 0 }}
        />
      </Field>
      <Field label="Overtime Rate">
        <NumberInput
          defaultValue={1.5}
          step={0.25}
          min={1}
          max={3}
          format={{ minimumFractionDigits: 2 }}
          width={4}
          suffix="×"
        />
      </Field>
      <Field label="Passing Score">
        <NumberInput
          defaultValue={0.4}
          step={0.05}
          min={0}
          max={1}
          width={4}
          format={{ style: "percent" }}
        />
      </Field>
    </div>
  ),
});

export const Imperial = meta.story({
  name: "Metric or imperial",
  render: () => (
    <div className="flex w-64 flex-col gap-6">
      <Field label="Trip Distance">
        <NumberInput defaultValue={128} unit="kilometer" width={8} />
      </Field>
      <Field label="Trip Distance (Imperial)">
        <NumberInput defaultValue={80} unit="mile" width={8} />
      </Field>
      <Field label="Cold Store Temperature">
        <NumberInput defaultValue={-18} unit="celsius" min={-40} max={10} width={6} />
      </Field>
    </div>
  ),
});

export const Keyboard = meta.story({
  args: { defaultValue: 10, min: 0, max: 20 },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Load Weight" });
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(12, expect.anything());
  },
});

export const FullWidth = meta.story({
  name: "Full width",
  args: { unit: "kilogram", defaultValue: 1250 },
  render: (args) => (
    <div className="w-80">
      <Field label="Load Weight" description="Without a width, the field fills its column.">
        <NumberInput {...args} />
      </Field>
    </div>
  ),
});
