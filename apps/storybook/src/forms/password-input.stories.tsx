import { Field, PasswordInput, passwordRules } from "@vera-ui/react";
import { expect, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Password Input",
  component: PasswordInput,
  render: (args) => (
    <div className="w-80">
      <Field label="Password" required>
        <PasswordInput {...args} />
      </Field>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText(/^Password/);
    await userEvent.type(input, "correct horse");
    await expect(input).toHaveAttribute("type", "password");
    const toggle = canvas.getByRole("button", { name: "Show Password" });
    await userEvent.click(toggle);
    await expect(input).toHaveAttribute("type", "text");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
  },
});

export const NewPassword = meta.story({
  name: "New password with strength",
  args: { autoComplete: "new-password", strength: true },
  render: (args) => (
    <div className="w-80">
      <Field label="New Password" description="A short sentence works well.">
        <PasswordInput {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText(/^New Password/);
    await userEvent.type(input, "payroll1");
    await expect(canvas.getByText("Weak")).toBeVisible();
    await userEvent.type(input, " runs on friday");
    await waitFor(() => expect(canvas.getByText(/Good|Strong/)).toBeVisible());
    await expect(canvas.getByText("At least 12 characters")).toHaveTextContent("done");
  },
});

export const CustomRequirements = meta.story({
  name: "Custom requirements",
  args: {
    autoComplete: "new-password",
    strength: true,
    requirements: [
      passwordRules.minLength(10),
      passwordRules.upperAndLower(),
      passwordRules.number(),
      passwordRules.symbol(),
      passwordRules.notContaining(["delia", "foster"], "Does not contain your name"),
    ],
  },
  render: (args) => (
    <div className="w-80">
      <Field label="New Password" description="Your company's password policy.">
        <PasswordInput {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText(/^New Password/);
    await userEvent.type(input, "Delia2026!");
    await expect(canvas.getByText("Does not contain your name")).toHaveTextContent("not yet");
    await expect(input).not.toBeValid();
    await userEvent.clear(input);
    await userEvent.type(input, "Payroll-2026");
    await expect(input).toBeValid();
  },
});
