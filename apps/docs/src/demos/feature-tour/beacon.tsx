import { Beacon, Button } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [seen, setSeen] = useState(false);
  return (
    <span className="relative inline-block">
      <Button variant="secondary">Edit Orders</Button>
      {!seen && (
        <Beacon
          label="New: Change Many Orders at Once"
          className="absolute -end-1.5 -top-1.5"
          onClick={() => setSeen(true)}
        />
      )}
    </span>
  );
}
