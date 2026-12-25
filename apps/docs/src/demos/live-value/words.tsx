import { Button, LiveValue } from "@vera-ui/react";
import { useState } from "react";

const states = ["Loading", "On the Road", "Delivered"];

export default function Example() {
  const [at, setAt] = useState(0);
  return (
    <div className="flex items-center gap-6 type-body-02">
      <LiveValue value={states[at]} />
      <Button variant="secondary" size="sm" onClick={() => setAt((at + 1) % states.length)}>
        Next State
      </Button>
    </div>
  );
}
