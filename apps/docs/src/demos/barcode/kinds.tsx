import { Barcode } from "@vera-ui/barcodes";

export default function Example() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-x-8 gap-y-6">
      <Barcode kind="ean13" value="9521234543213" caption="EAN-13, for products" />
      <Barcode kind="itf14" value="19521234543210" bar={1.5} caption="ITF-14, for boxes" />
      <Barcode kind="code39" value="BAY 04" caption="Code 39, for older scanners" />
      <Barcode kind="datamatrix" value="VW-004821" caption="Data Matrix, for small parts" />
    </div>
  );
}
