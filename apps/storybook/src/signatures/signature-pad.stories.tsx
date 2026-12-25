import { Button } from "@vera-ui/react";
import { SignaturePad, type SignatureValue, signaturePng, signatureSvg } from "@vera-ui/signature";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { drawOn, madeUp, scribble } from "./hand";

const meta = preview.meta({
  title: "Signatures/Signature Pad",
  component: SignaturePad,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="max-w-lg">
        <Story />
      </div>
    ),
  ],
});

/** Sign with a finger, a pen or a mouse. Quick lines get thin, slow ones get firm. */
export const Draw = meta.story({
  play: async () => {
    drawOn(screen.getByRole("img", { name: /empty/ }), scribble);
    await waitFor(() =>
      expect(screen.getByRole("img", { name: "Signature, signed" })).toBeVisible(),
    );
    await userEvent.click(screen.getByRole("button", { name: "Undo Last Stroke" }));
    await expect(screen.getByRole("img", { name: /empty/ })).toBeVisible();
    drawOn(screen.getByRole("img", { name: /empty/ }), scribble);
    await waitFor(() => expect(screen.getByRole("button", { name: "Clear" })).toBeEnabled());
  },
});

/** For people who cannot draw, or do not want to. It counts just the same. */
export const Type = meta.story({
  play: async () => {
    await userEvent.click(screen.getByRole("radio", { name: "Type" }));
    await userEvent.type(screen.getByLabelText("Full Name"), "Nicole Parker");
    await expect(screen.getByRole("img", { name: "Signature: Nicole Parker" })).toBeVisible();
    await settled();
  },
});

function Files() {
  const [value, setValue] = useState<SignatureValue | null>(() => madeUp());
  const save = (blob: Blob, name: string) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
  };
  return (
    <div className="flex flex-col gap-3">
      <SignaturePad value={value} onValueChange={setValue} />
      <div className="flex gap-2">
        <Button
          variant="secondary"
          disabled={!value}
          onClick={async () => value && save(await signaturePng(value), "signature.png")}
        >
          Save as PNG
        </Button>
        <Button
          variant="secondary"
          disabled={!value}
          onClick={() =>
            value &&
            save(new Blob([signatureSvg(value)], { type: "image/svg+xml" }), "signature.svg")
          }
        >
          Save as SVG
        </Button>
      </div>
    </div>
  );
}

/** The value is plain data that you can save. Files come out in dark ink, in every theme. */
export const ToAFile = meta.story({
  name: "Saved to a File",
  render: () => <Files />,
  play: async () => {
    const png = await signaturePng(madeUp());
    await expect(png.size).toBeGreaterThan(2000);
    const typed = await signaturePng({ kind: "typed", name: "Roger Shaw" });
    await expect(typed.size).toBeGreaterThan(2000);
  },
});
