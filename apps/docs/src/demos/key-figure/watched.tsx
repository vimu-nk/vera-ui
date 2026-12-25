import { Button, KeyFigure } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [seats, setSeats] = useState(1284);
  return (
    <div className="flex w-72 max-w-full flex-col items-start gap-4">
      <KeyFigure label="Students Checked In" value={seats} live className="w-full" />
      <Button variant="secondary" onClick={() => setSeats((now) => now + 37)}>
        A Bus Arrives
      </Button>
    </div>
  );
}
