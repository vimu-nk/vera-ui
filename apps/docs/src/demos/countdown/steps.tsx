import { Countdown } from "@vera-ui/react";
import { useState } from "react";

const HOUR = 3_600_000;

export default function Example() {
  const [now] = useState(() => Date.now());
  return (
    <Countdown
      label="Time to Resolve"
      due={now + 30 * HOUR}
      from={now - 18 * HOUR}
      stages={[
        { label: "First Reply", by: now - 14 * HOUR, done: true },
        { label: "Cause Found", by: now - 2.5 * HOUR },
        { label: "Fix Agreed", by: now + 9 * HOUR },
      ]}
    />
  );
}
