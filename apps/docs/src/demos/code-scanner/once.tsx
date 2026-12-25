import { CodeScanner } from "@vera-ui/barcodes";
import { pretendCamera } from "../pretend-camera";

const pass = pretendCamera(
  [{ kind: "qr", value: "PASS-7731", title: "Visitor Pass", tilt: -9, stays: 60 }],
  false,
);

export default function Example() {
  return (
    <CodeScanner
      label="Scan the Visitor Pass"
      once
      kinds={["qr"]}
      source={pass}
      onScan={() => ({ tone: "good", message: "Welcome, Nicole Parker" })}
      className="w-120 max-w-full"
    />
  );
}
