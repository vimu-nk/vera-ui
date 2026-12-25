import { CodeScanner, type ScanVerdict } from "@vera-ui/barcodes";
import { pretendCamera } from "../pretend-camera";

const boxes = pretendCamera([
  { kind: "ean13", value: "9521234543213", title: "Drill Bits, 10 Pieces", tilt: -7 },
  { kind: "qr", value: "https://example.com/a/VW-004821", title: "Forklift 12", tilt: 11 },
  { kind: "code128", value: "LT-90417", title: "Return to Lansdowne", tilt: 4 },
]);
const known: Record<string, ScanVerdict> = {
  "9521234543213": { tone: "good", message: "Drill Bits, 10 Pieces" },
  "https://example.com/a/VW-004821": { tone: "warn", message: "Forklift 12 needs its check" },
};

export default function Example() {
  return (
    <CodeScanner
      label="Scan the Boxes"
      source={boxes}
      onScan={({ value }) => known[value] ?? { tone: "bad", message: "Not on this order" }}
      className="w-120 max-w-full"
    />
  );
}
