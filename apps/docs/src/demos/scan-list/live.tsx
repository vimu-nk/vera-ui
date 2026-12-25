import { CodeScanner, ScanList, useScanList } from "@vera-ui/barcodes";
import { order } from "../codes";
import { pretendCamera } from "../pretend-camera";

const boxes = pretendCamera([
  { kind: "ean13", value: "9521234543213", title: "Drill Bits, 10 Pieces", tilt: -6 },
  { kind: "ean13", value: "9521234500018", title: "Work Gloves, Size 9", tilt: 9 },
  { kind: "code128", value: "LT-90417", title: "Return to Lansdowne", tilt: 5 },
  { kind: "code128", value: "VW-004822", title: "Pallet Scale", tilt: -10 },
]);

export default function Example() {
  const list = useScanList({ items: order });
  return (
    <div className="grid items-start gap-5 md:grid-cols-2">
      <CodeScanner label="Scan the Boxes" onScan={list.scan} source={boxes} />
      <ScanList
        title="Order PO-2281"
        list={list}
        noun={["piece", "pieces"]}
        headingLevel={3}
        className="max-h-[480px]"
      />
    </div>
  );
}
