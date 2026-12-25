import { Meter } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      <Meter label="Solid" value={62} appearance="solid" />
      <Meter label="Chips" value={62} appearance="chips" />
      <Meter label="Upright Chips" value={62} appearance="upright-chips" />
    </div>
  );
}
