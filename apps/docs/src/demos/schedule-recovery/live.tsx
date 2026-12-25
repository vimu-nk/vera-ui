import { ScheduleRecovery } from "@vera-ui/shipping";
import { useState } from "react";
import { recoveryOptions, recoveryPorts } from "../recovery";

export default function Example() {
  const [used, setUsed] = useState<string>();
  return (
    <ScheduleRecovery
      label="Vera Horizon, 612W"
      description={used ? `${used} is used now` : "1 d 8 h late since Los Angeles"}
      ports={recoveryPorts}
      options={recoveryOptions}
      onChoose={(option) => setUsed(option.title)}
    />
  );
}
