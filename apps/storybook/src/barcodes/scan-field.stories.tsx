import { checkCode, ScanField, useHandheldScanner } from "@vera-ui/barcodes";
import { Button, Field, KeyValueList, TextInput } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled, wait } from "../layout/settled";
import { pretendCamera } from "./camera";

const meta = preview.meta({
  title: "Barcodes and Labels/Scan Field",
  component: ScanField,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
});

/** Types the way a handheld scanner does: all at once, with Enter at the end. */
const handheld = async (text: string, on: Element = document.body, late = -1) => {
  for (const [index, key] of [...text, "Enter"].entries()) {
    // On a busy computer a letter can come late.
    await wait(index === late ? 70 : 4);
    const go = on.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
    if (go && on instanceof HTMLInputElement && key.length === 1)
      document.execCommand("insertText", false, key);
  }
};

/** Type the number, press the button for the camera, or use a handheld scanner. */
export const WithCamera = meta.story({
  render: () => (
    <Field label="Asset Number" description="It is on the sticker, under the square code.">
      <ScanField
        placeholder="VW-000000"
        scanLabel="Scan the Sticker"
        source={pretendCamera(
          [{ kind: "qr", value: "VW-004821", title: "Forklift 12", tilt: 8, stays: 60 }],
          false,
        )}
      />
    </Field>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Scan the Sticker" }));
    await waitFor(() => expect(screen.getByRole("dialog")).toBeVisible());
    await waitFor(() => expect(screen.getByLabelText("Asset Number")).toHaveValue("VW-004821"), {
      timeout: 15_000,
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await settled();
  },
});

/** The code is checked as soon as it is in. The words say what to look at. */
export const Checked = meta.story({
  name: "With a Check",
  render: () => (
    <Field label="Product Number" required>
      <ScanField kinds={["ean13", "ean8"]} check={(value) => checkCode("ean13", value)} />
    </Field>
  ),
  play: async () => {
    const field = screen.getByLabelText(/Product Number/);
    await userEvent.type(field, "9521234543217{Enter}");
    await expect(await screen.findByText(/last digit should be 3, not 7/)).toBeVisible();
    await settled();
  },
});

function Desk() {
  const [asset, setAsset] = useState("");
  const [seen, setSeen] = useState<string[]>([]);
  useHandheldScanner(({ value }) => setSeen((before) => [value, ...before].slice(0, 3)));
  return (
    <div className="flex flex-col gap-5">
      <Field label="Asset Number">
        <ScanField value={asset} onValueChange={setAsset} />
      </Field>
      <Field label="Note" optional>
        <TextInput />
      </Field>
      <Button variant="secondary" className="self-start">
        Save
      </Button>
      <KeyValueList
        items={[{ label: "Scanned With No Field Open", value: seen.join(", ") || "Nothing yet" }]}
      />
    </div>
  );
}

/**
 * A handheld scanner is a very fast keyboard. In the field it replaces the old code. When no field
 * has the cursor, `useHandheldScanner` hears it anywhere on the page, and buttons stay unpressed.
 */
export const Handheld = meta.story({
  name: "Handheld Scanner",
  render: () => <Desk />,
  play: async () => {
    const field = screen.getByLabelText("Asset Number");
    await userEvent.type(field, "old");
    await wait(150);
    await handheld("VW-004823", field, 4);
    await waitFor(() => expect(field).toHaveValue("VW-004823"));
    screen.getByRole("button", { name: "Save" }).focus();
    await handheld("LT-90417", screen.getByRole("button", { name: "Save" }), 3);
    await waitFor(() => expect(screen.getByText("LT-90417")).toBeVisible());
    await settled();
  },
});
