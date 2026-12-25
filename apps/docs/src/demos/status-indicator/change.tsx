import { Button, StatusIndicator } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [warm, setWarm] = useState(false);
  return (
    <div className="flex items-center gap-6">
      <StatusIndicator status={warm ? "warning" : "success"} pulse>
        {warm ? "Too Warm" : "Cooling"}
      </StatusIndicator>
      <Button size="sm" variant="secondary" onClick={() => setWarm(!warm)}>
        {warm ? "Close the Door" : "Open the Door"}
      </Button>
    </div>
  );
}
