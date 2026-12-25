import { BerthPlan } from "@vera-ui/shipping";
import { useState } from "react";
import { closures, quay, TODAY, tide, vessels, ZONE } from "../terminal";

export default function Example() {
  const [all, setAll] = useState(vessels);
  return (
    <BerthPlan
      label="South Terminal"
      quay={quay}
      closures={closures}
      tide={tide}
      cranes={11}
      vessels={all}
      timeZone={ZONE}
      defaultDate={TODAY}
      onChange={({ vessel, position, start, end }) =>
        setAll((old) =>
          old.map((each) => (each.id === vessel.id ? { ...each, position, start, end } : each)),
        )
      }
    />
  );
}
