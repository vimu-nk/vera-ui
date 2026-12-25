import { Field, TextInput } from "@vera-ui/react";
import { SignatureField } from "@vera-ui/signature";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { drawOn, madeUp, scribble } from "./hand";

const meta = preview.meta({
  title: "Signatures/Signature Field",
  component: SignatureField,
  parameters: { layout: "padded" },
  args: { label: "Driver Signature" },
});

/** One field among others. The button opens a large sheet, the whole screen on a phone. */
export const InAForm = meta.story({
  render: () => (
    <div className="grid max-w-2xl items-start gap-5 md:grid-cols-2">
      <Field label="Vehicle">
        <TextInput defaultValue="Van 07" />
      </Field>
      <Field label="Kilometers at Return">
        <TextInput defaultValue="48,210" />
      </Field>
      <Field label="Driver Signature">
        <SignatureField
          label="Driver Signature"
          statement="I return the van clean and with a full tank."
        />
      </Field>
      <Field label="Supervisor Signature">
        <SignatureField label="Supervisor Signature" defaultValue={madeUp(2)} />
      </Field>
    </div>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: /Sign Here/ }));
    await waitFor(() => expect(screen.getByRole("dialog")).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Use Signature" }));
    await expect(await screen.findByText("Sign here first.")).toBeVisible();
    await settled();
    drawOn(screen.getByRole("img", { name: /empty/ }), scribble);
    await userEvent.click(screen.getByRole("button", { name: "Use Signature" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(screen.getAllByRole("button", { name: "Sign Again" })).toHaveLength(2);
    await settled();
  },
});

/** The sheet itself. */
export const TheSheet = meta.story({
  args: { statement: "I return the van clean and with a full tank." },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: /Sign Here/ }));
    await waitFor(() => expect(screen.getByRole("dialog")).toBeVisible());
    await settled();
    drawOn(screen.getByRole("img", { name: /empty/ }), scribble);
    await waitFor(() => expect(screen.getByRole("button", { name: "Clear" })).toBeEnabled());
  },
});
