import { Slider } from "@vera-ui/react";

export default function Example() {
  return (
    <Slider
      className="w-60"
      label="Year of Birth"
      defaultValue={1984}
      min={1940}
      max={2010}
      format={{ useGrouping: false }}
    />
  );
}
