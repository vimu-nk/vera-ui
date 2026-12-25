import { Trend } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Trend change={12_400} type="currency" goodWhen="down" comparison="more than planned" />
      <Trend change={-4} type="number" comparison="places since last term" />
      <Trend change={12} type="unit" unit="minute" goodWhen="down" comparison="on the usual wait" />
    </div>
  );
}
