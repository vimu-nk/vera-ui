import { LabelSheet, stickerPapers } from "@vera-ui/barcodes";
import { assets } from "../codes";

export default function Example() {
  return (
    <LabelSheet
      title="Asset Labels"
      labels={assets}
      paper={stickerPapers.a4x24}
      defaultCopies={2}
      className="h-[600px]"
    />
  );
}
