import { Barcode } from "@vera-ui/barcodes";

export default function Example() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-8">
      <Barcode
        kind="gs1-128"
        value="(01)09521234543213(17)271231(10)B2041"
        bar={1.5}
        caption="GS1-128, for pallets"
      />
      <Barcode
        kind="gs1-datamatrix"
        value="(01)09521234543213(17)271231(10)B2041"
        height={96}
        caption="GS1 Data Matrix, for medicine"
      />
    </div>
  );
}
