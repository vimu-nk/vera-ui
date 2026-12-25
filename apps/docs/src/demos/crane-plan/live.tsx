import { CranePlan } from "@vera-ui/shipping";
import { useState } from "react";
import { craneJobs, leaves, planBays, planCranes, ZONE } from "../terminal";

export default function Example() {
  const [jobs, setJobs] = useState(craneJobs);
  return (
    <CranePlan
      label="Vera Horizon, 612W"
      cranes={planCranes}
      bays={planBays}
      structures={[
        { after: 14, kind: "bridge" },
        { after: 42, kind: "funnel" },
      ]}
      jobs={jobs}
      leaves={leaves}
      timeZone={ZONE}
      onChange={({ job, ...to }) =>
        setJobs((all) => all.map((each) => (each.id === job.id ? { ...each, ...to } : each)))
      }
    />
  );
}
