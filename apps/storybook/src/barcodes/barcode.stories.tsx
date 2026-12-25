import { Barcode, checkCode } from "@vera-ui/barcodes";
import { Field, TextInput } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";

const meta = preview.meta({
  title: "Barcodes and Labels/Barcode",
  component: Barcode,
  args: { value: "VW-004821" },
});

/** Your own numbers, for assets, badges and shelves. */
export const Overview = meta.story({
  render: () => <Barcode value="VW-004821" label="Forklift 12" caption="Forklift 12" actions />,
  play: settled,
});

/** Which one to use depends on who scans it. */
export const Kinds = meta.story({
  render: () => (
    <div className="flex max-w-4xl flex-wrap items-end gap-x-8 gap-y-6">
      <Barcode kind="ean13" value="9521234543213" caption="EAN-13, for products in stores" />
      <Barcode kind="ean8" value="95200002" caption="EAN-8, for very small products" />
      <Barcode kind="itf14" value="19521234543210" bar={1.5} caption="ITF-14, for boxes" />
      <Barcode kind="code39" value="BAY 04" caption="Code 39, for older scanners" />
      <Barcode kind="datamatrix" value="VW-004821" caption="Data Matrix, for small parts" />
      <Barcode
        kind="pdf417"
        value="WAYBILL 2026-4821 NEW YORK TO ALBANY"
        caption="PDF417, for documents"
      />
    </div>
  ),
  play: settled,
});

/** Product, expiry date and batch in one code. Pallets and medicine use these. */
export const Gs1 = meta.story({
  name: "GS1 Codes",
  render: () => (
    <div className="flex flex-wrap items-end gap-8">
      <Barcode
        kind="gs1-128"
        value="(01)09521234543213(17)271231(10)B2041"
        bar={1.5}
        caption="GS1-128, for pallets and parcels"
      />
      <Barcode
        kind="gs1-datamatrix"
        value="(01)09521234543213(17)271231(10)B2041"
        height={96}
        caption="GS1 Data Matrix"
      />
    </div>
  ),
  play: settled,
});

/** The last digit of a product number proves the others. Change one digit to see it. */
export const WrongDigit = meta.story({
  name: "A Wrong Digit",
  render: function Wrong() {
    const [value, setValue] = useState("9521234543218");
    const problem = checkCode("ean13", value);
    return (
      <div className="flex w-80 flex-col gap-4">
        <Field label="Product Number" error={problem ?? undefined}>
          <TextInput value={value} onValueChange={setValue} inputMode="numeric" width={13} />
        </Field>
        {!problem && <Barcode kind="ean13" value={value} />}
      </div>
    );
  },
  play: async () => {
    await expect(screen.getByText(/The last digit should be 3, not 8/)).toBeVisible();
    await userEvent.type(screen.getByLabelText("Product Number"), "{Backspace}3");
    await waitFor(() =>
      expect(screen.getByRole("img", { name: /EAN-13: 9521234543213/ })).toBeVisible(),
    );
    await settled();
  },
});
