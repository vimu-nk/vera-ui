import { Button, RollingNumber } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex flex-col items-start gap-4">
      <RollingNumber
        key={round}
        value={0.942}
        startFrom={0.1}
        type="percent"
        decimals={1}
        className="type-metric-03"
      />
      <Button variant="secondary" onClick={() => setRound(round + 1)}>
        Play Again
      </Button>
    </div>
  );
}
