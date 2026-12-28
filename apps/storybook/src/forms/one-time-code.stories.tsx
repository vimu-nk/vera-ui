import { Field, OneTimeCode, type OneTimeCodeStatus } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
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

function Checked() {
  const [status, setStatus] = useState<OneTimeCodeStatus>("idle");
  return (
    <Field label="Verification Code">
      <OneTimeCode
        autoFocus
        status={status}
        onValueChange={() => setStatus("idle")}
        onValueComplete={(code) => {
          setStatus("checking");
          setTimeout(() => setStatus(code === "123456" ? "accepted" : "wrong"), 400);
        }}
      />
    </Field>
  );
}
/** The boxes are locked while the code is checked. After a wrong one, people start over. */
export const CheckedByTheApp = meta.story({
  render: () => <Checked />,
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole("textbox", { name: "Verification Code" });
    await expect(first).toHaveFocus();
    await userEvent.keyboard("123455");
    const last = canvas.getByRole("textbox", { name: "Character 6 of 6" });
    await expect(canvas.getByText("Checking the code…")).toBeVisible();
    await expect(last).toHaveAttribute("readonly");
    await expect(last).toHaveFocus();
    await waitFor(() => expect(canvas.getByRole("alert")).toHaveTextContent(/doesn't match/));
    await expect(last).toHaveAttribute("aria-invalid", "true");
    await expect(last).not.toHaveAttribute("readonly");
    // Back at the start: the next key empties the boxes, also when it is the same as before.
    await waitFor(() => expect(first).toHaveFocus());
    await userEvent.keyboard("1");
    await expect(last).toHaveValue("");
    await userEvent.keyboard("23456");
    await waitFor(() => expect(canvas.getByText("Code accepted")).toBeVisible());
    await expect(last).toHaveValue("6");
    await expect(last).not.toHaveAttribute("aria-invalid");
  },
});

/** Each state has an icon and words, not only a color. */
export const Statuses = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      {(["idle", "checking", "accepted", "wrong"] as const).map((status) => (
        <OneTimeCode key={status} aria-label="Code" defaultValue="482913" status={status} />
      ))}
    </div>
  ),
});

export const Large = meta.story({ args: { size: "lg" } });

/** On a small phone the boxes shrink together and stay inside the form. */
export const NarrowPhone = meta.story({
  render: () => (
    <div className="w-60" data-testid="form">
      <OneTimeCode aria-label="Code" size="lg" />
    </div>
  ),
  play: async ({ canvas }) => {
    const last = canvas.getByRole("textbox", { name: "Character 6 of 6" });
    const form = canvas.getByTestId("form").getBoundingClientRect();
    await expect(last.getBoundingClientRect().right).toBeLessThanOrEqual(form.right + 0.5);
  },
});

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
