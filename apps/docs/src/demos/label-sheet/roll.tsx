import { LabelSheet } from "@vera-ui/barcodes";
import { assets } from "../codes";

export default function Example() {
  return <LabelSheet title="Asset Labels" labels={assets} size="shelf" />;
}
