import { Countdown } from "@vera-ui/react";
import { useState } from "react";

const HOUR = 3_600_000;

export default function Example() {
  const [now] = useState(() => Date.now());
  return (
    <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
      <Countdown label="Running Short" due={now + 0.7 * HOUR} from={now - 9 * HOUR} />
      <Countdown label="Too Late" due={now - 3.2 * HOUR} from={now - 27 * HOUR} />
      <Countdown
        label="Done in Time"
        due={now + 5 * HOUR}
        from={now - 19 * HOUR}
        doneAt={now - 2 * HOUR}
      />
      <Countdown
        label="Paused"
        due={now + 20 * HOUR}
        from={now - 4 * HOUR}
        paused="waiting for the customer"
        pausedAt={now - HOUR}
      />
    </div>
  );
}
