import {
  Button,
  Checkbox,
  DatePicker,
  Field,
  Form,
  NumberInput,
  RadioGroup,
  Select,
  TextInput,
} from "@vera-ui/react";
import { expect, fn, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { departments } from "./data";

const meta = preview.meta({
  title: "Forms/Form",
  component: Form,
  args: { onFormSubmit: fn(), children: null },
  render: ({ children: _children, ...args }) => (
    <Form {...args} className="w-full max-w-lg">
      <h2 className="type-heading-03">New Employee</h2>
      <Field
        name="employeeId"
        label="Employee ID"
        description="Six digits, from the badge."
        required
        messages={{ valueMissing: "Enter a six-digit employee ID." }}
        validate={(value) =>
          /^\d{6}$/.test(String(value ?? "")) ? null : "Enter a six-digit employee ID."
        }
      >
        <TextInput inputMode="numeric" width={6} placeholder="004521" />
      </Field>
      <Field
        name="email"
        label="Work Email"
        required
        messages={{
          valueMissing: "Enter a work email address.",
          typeMismatch: "Enter an email address like name@company.com.",
        }}
      >
        <TextInput type="email" autoComplete="email" placeholder="name@company.com" />
      </Field>
      <Field
        name="department"
        label="Department"
        required
        messages={{ valueMissing: "Choose a department." }}
      >
        <Select items={departments} placeholder="Choose a Department" />
      </Field>
      <div className="grid gap-6 md:grid-cols-2">
        <Field name="startDate" label="Start Date" optional>
          <DatePicker locale="en-US" />
        </Field>
        <Field name="salary" label="Monthly Salary" optional>
          <NumberInput format={{ style: "currency", maximumFractionDigits: 0 }} steppers={false} />
        </Field>
      </div>
      <RadioGroup
        name="contract"
        label="Contract"
        defaultValue="permanent"
        orientation="horizontal"
        options={[
          { value: "permanent", label: "Permanent" },
          { value: "fixed", label: "Temporary" },
          { value: "casual", label: "Casual" },
        ]}
      />
      <Checkbox name="payroll" label="Add to This Month's Payroll" defaultChecked />
      <div className="flex gap-2">
        <Button type="submit">Create Employee</Button>
        <Button type="reset" variant="ghost">
          Clear
        </Button>
      </div>
    </Form>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Create Employee" }));
    // The summary lists every problem and takes focus.
    const summary = await canvas.findByRole("alert");
    await waitFor(() => expect(summary).toHaveFocus());
    await expect(summary).toHaveTextContent("Fix 3 Problems to Continue");
    await expect(args.onFormSubmit).not.toHaveBeenCalled();
    // Each problem links to its field.
    await userEvent.click(canvas.getByRole("link", { name: "Enter a six-digit employee ID." }));
    const id = canvas.getByRole("textbox", { name: /Employee ID/ });
    await expect(id).toHaveFocus();
    await userEvent.type(id, "104233");
    await userEvent.tab();
    await waitFor(() =>
      expect(canvas.getByRole("alert")).toHaveTextContent("Fix 2 Problems to Continue"),
    );
  },
});

export const ValidOnBlur = meta.story({
  name: "Checks on blur",
  play: async ({ canvas, userEvent }) => {
    const email = canvas.getByRole("textbox", { name: /Work Email/ });
    await userEvent.type(email, "alice");
    await userEvent.tab();
    await waitFor(() =>
      expect(canvas.getByText("Enter an email address like name@company.com.")).toBeVisible(),
    );
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await userEvent.type(email, "@vera.app");
    await waitFor(() => expect(email).not.toHaveAttribute("aria-invalid"));
  },
});
