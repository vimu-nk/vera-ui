import { Switch } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [on, setOn] = useState(true);
  return (
    <Switch
      label={on ? "Night Mode On" : "Turn On Night Mode"}
      checked={on}
      onCheckedChange={setOn}
    />
  );
}
