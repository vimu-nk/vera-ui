import { CopyButton } from "@vera-ui/react";
import { useState } from "react";

const seats = ["A1", "A2", "B4", "C7"];

export default function Example() {
  const [times, setTimes] = useState(0);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <CopyButton
        label="Copy Free Seats"
        // Runs on the click, so the text is always up to date.
        value={() => seats.join(", ")}
        onCopy={() => setTimes(times + 1)}
      />
      <span className="type-body-01 text-text-secondary">Copied {times} times</span>
    </div>
  );
}
