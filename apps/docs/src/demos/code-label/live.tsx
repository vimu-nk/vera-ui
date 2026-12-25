import { CodeLabel } from "@vera-ui/barcodes";
import { assets } from "../codes";

export default function Example() {
  return assets
    .slice(0, 1)
    .map((asset) => (
      <CodeLabel key={asset.id} {...asset} className="rounded-[2px] shadow-raised" />
    ));
}
