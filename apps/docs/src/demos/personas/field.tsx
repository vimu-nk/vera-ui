import { Camera, Check, NavigationArrow } from "@phosphor-icons/react";
import { Button, KeyValueList, LiveValue, StepTransition } from "@vera-ui/react";
import { useState } from "react";

const stops = [
  { to: "Brightwell Tires", street: "14 Mill Lane, Providence", parcels: "2 parcels" },
  { to: "Lansdowne Traders", street: "80 Main Street, Newark", parcels: "1 pallet" },
  { to: "Diana Shaw", street: "3 Church Road, Attleborough", parcels: "1 parcel" },
];

export default function Example() {
  const [at, setAt] = useState(0);
  const stop = stops[at % stops.length];
  if (!stop) return null;
  return (
    <div className="w-80 max-w-full">
      <p className="mb-3 type-body-01 text-text-secondary">
        <LiveValue value={7 - at} /> stops left today
      </p>
      <StepTransition step={at}>
        <h3 className="type-heading-05">{stop.to}</h3>
        <p className="mt-1 mb-4 type-body-02">{stop.street}</p>
        <KeyValueList
          layout="beside"
          items={[
            { label: "Bring", value: stop.parcels },
            { label: "Signature", value: "Needed" },
          ]}
        />
      </StepTransition>
      <div className="mt-5 grid gap-3">
        <Button
          size="xl"
          fullWidth
          startIcon={<Check />}
          disabled={at > 5}
          onClick={() => setAt(at + 1)}
        >
          Delivered
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <Button size="xl" variant="secondary" startIcon={<NavigationArrow />}>
            Show Way
          </Button>
          <Button size="xl" variant="secondary" startIcon={<Camera />}>
            Add Photo
          </Button>
        </div>
      </div>
    </div>
  );
}
