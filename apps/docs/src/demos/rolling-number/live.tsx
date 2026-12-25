import { Button, RollingNumber } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [count, setCount] = useState(1284);
  return (
    <div className="flex flex-col items-start gap-4">
      <RollingNumber value={count} className="type-metric-03" />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setCount((now) => now + 1)}>
          Add 1
        </Button>
        <Button variant="secondary" onClick={() => setCount((now) => now + 137)}>
          Add 137
        </Button>
        <Button variant="secondary" onClick={() => setCount((now) => Math.max(0, now - 1000))}>
          Take Away 1,000
        </Button>
      </div>
    </div>
  );
}
