import { ChartFrame } from "@vera-ui/react";
import { SpaceBySailing } from "@vera-ui/shipping";
import { space } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Space on the Next Sailings" footer="TEU, sold of what each share may sell">
      <SpaceBySailing sailings={space} />
    </ChartFrame>
  );
}
