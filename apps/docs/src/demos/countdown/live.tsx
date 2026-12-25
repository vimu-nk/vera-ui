import { Countdown } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [now] = useState(() => Date.now());
  return (
    <Countdown
      label="Time to Answer"
      due={now + 5.4 * 3_600_000}
      from={now - 4 * 3_600_000}
      className="w-80 max-w-full"
    />
  );
}
