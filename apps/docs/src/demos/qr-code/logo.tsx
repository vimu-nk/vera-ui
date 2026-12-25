import { QrCode } from "@vera-ui/barcodes";
import { mark } from "../codes";

export default function Example() {
  return (
    <QrCode
      value="https://example.com"
      label="Vera Works"
      logo={mark}
      caption="Opens our website"
      size={200}
    />
  );
}
