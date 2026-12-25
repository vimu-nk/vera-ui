import { Button, RollingNumber } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [total, setTotal] = useState(124_805);
  return (
    <div className="flex flex-col items-start gap-4">
      <RollingNumber value={total} type="currency" className="type-metric-03" />
      <Button variant="secondary" onClick={() => setTotal((now) => now + 862)}>
        Take a Payment
      </Button>
    </div>
  );
}
