import { ScanList, useScanList } from "@vera-ui/barcodes";
import { order } from "../codes";

export default function Example() {
  const list = useScanList({
    items: order,
    defaultValue: {
      counts: { drill: 4, gloves: 3, tape: 3, paper: 12 },
      extras: { "LT-90417": 1 },
    },
  });
  return (
    <ScanList
      title="Order PO-2281"
      list={list}
      noun={["piece", "pieces"]}
      headingLevel={4}
      className="mx-auto max-w-lg"
    />
  );
}
