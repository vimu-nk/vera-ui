import { Meter } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-7">
      <Meter
        label="Loading Bays in Use"
        value={9}
        max={12}
        chips={12}
        valueText="9 of 12"
        size="lg"
      />
      <Meter
        label="Vacation Taken"
        value={13.5}
        max={24}
        chips={24}
        appearance="upright-chips"
        valueText="13.5 of 24 days"
        size="lg"
      />
    </div>
  );
}
