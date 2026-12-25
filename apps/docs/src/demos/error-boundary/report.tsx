import { Button, ErrorBoundary } from "@vera-ui/react";
import { useState } from "react";

function Fuel({ broken }: { broken: boolean }) {
  if (broken) throw new Error("Tank 1 has no size");
  return <p className="type-body-01">Tank 1 is 22% full.</p>;
}

export default function Example() {
  const [broken, setBroken] = useState(false);
  const [heard, setHeard] = useState("");
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      <ErrorBoundary resetKeys={[broken]} onError={(error) => setHeard(error.message)}>
        <Fuel broken={broken} />
      </ErrorBoundary>
      <Button size="sm" variant="secondary" onClick={() => setBroken(true)}>
        Break It
      </Button>
      {heard && <p className="type-body-01 text-text-secondary">Your team hears: "{heard}"</p>}
    </div>
  );
}
