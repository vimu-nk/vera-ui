import { Button, LiveValue, LoadingBar } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(38);
  const refresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setCount((now) => now + 3);
    }, 1800);
  };
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="relative w-80 max-w-full overflow-hidden rounded-container border border-border-subtle-01 bg-layer-01 p-4">
        <LoadingBar loading={loading} label="Loading Orders" className="absolute inset-x-0 top-0" />
        <p className="type-heading-compact-01">
          <LiveValue value={count} /> Open Orders
        </p>
        <p className="type-body-01 text-text-secondary">The newest is from Providence.</p>
      </div>
      <Button size="sm" variant="secondary" onClick={refresh}>
        Refresh
      </Button>
    </div>
  );
}
