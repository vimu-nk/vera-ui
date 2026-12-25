import { type Alert, AlertList } from "@vera-ui/react";
import { useState } from "react";
import { alerts, ZONE } from "../planning";

export default function Example() {
  const [all, setAll] = useState(alerts);
  const change = (some: readonly Alert[], to: Partial<Alert>) =>
    setAll(all.map((each) => (some.some(({ id }) => id === each.id) ? { ...each, ...to } : each)));
  return (
    <AlertList
      label="Site Alerts"
      alerts={all}
      timeZone={ZONE}
      people={[{ id: "tom", name: "Tom Beckett", description: "On duty until 6:00 PM" }]}
      onTake={(some) => change(some, { takenBy: { name: "You", mine: true } })}
      onRelease={(some) => change(some, { takenBy: undefined })}
      onSnooze={(some, until) => change(some, { snoozedUntil: until ?? undefined })}
      onPassOn={(some, person) => change(some, { takenBy: person })}
    />
  );
}
