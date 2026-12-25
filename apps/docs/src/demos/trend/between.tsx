import { changeBetween, Trend } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Trend change={changeBetween(318, 294)} comparison="on last week" />
      <Trend change={changeBetween(42, 0)} />
    </div>
  );
}
