import { CodeLabel, LabelSheet, stickerPapers } from "@vera-ui/barcodes";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { assets, parcel } from "./data";

const meta = preview.meta({
  title: "Barcodes and Labels/Code Label",
  component: CodeLabel,
  subcomponents: { LabelSheet },
  parameters: { layout: "padded" },
  args: { ...parcel },
});

const edge = "rounded-[2px] shadow-raised";
const [forklift] = assets;

/** The size decides what fits. Small labels keep the title and the code. */
export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-wrap items-start gap-6 overflow-x-auto pb-3">
      <CodeLabel {...parcel} size="parcel" className={edge} />
      <div className="flex flex-col items-start gap-6">
        <CodeLabel
          {...parcel}
          title="Drill Bits, 10 Pieces"
          note="Shelf B-14"
          code={{ kind: "ean13", value: "9521234543213" }}
          size="box"
          className={edge}
        />
        {forklift && <CodeLabel {...forklift} size="shelf" className={edge} />}
        <CodeLabel
          title="Bolt M8"
          code={{ kind: "datamatrix", value: "M8-40-A2" }}
          facts={[{ label: "Bin", value: "C-07" }]}
          size="small"
          className={edge}
        />
      </div>
    </div>
  ),
  play: settled,
});

/**
 * Stickers on a normal printer. Press the place where the first unused sticker is, and choose how
 * many copies. Print sends the labels only, at their real size.
 */
export const OnStickers = meta.story({
  name: "Sheet of Stickers",
  render: () => (
    <LabelSheet
      title="Asset Labels"
      labels={assets}
      paper={stickerPapers.a4x24}
      defaultCopies={2}
      className="h-[700px]"
    />
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Start at sticker 5" }));
    await expect(screen.getByText(/10 Labels, 1 Sheet/)).toBeVisible();
    await settled();
  },
});

/** A label printer takes each label as a page of its own. */
export const OnARoll = meta.story({
  name: "Label Printer",
  render: () => <LabelSheet title="Asset Labels" labels={assets} size="shelf" />,
  play: settled,
});

/** A long value makes the bars too fine for a small label. Vera says so before anyone prints. */
export const TooFine = meta.story({
  name: "Bars Too Fine",
  render: () => (
    <LabelSheet
      title="Pallet Labels"
      labels={[
        {
          id: "1",
          ...parcel,
          code: { kind: "gs1-128", value: "(01)09521234543213(17)271231(10)B2041" },
        },
      ]}
      size="small"
    />
  ),
  play: async () => {
    await expect(screen.getByText(/too fine for most scanners/)).toBeVisible();
    await settled();
  },
});
