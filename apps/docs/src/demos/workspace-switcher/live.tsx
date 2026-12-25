import { WorkspaceSwitcher } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [site, setSite] = useState("albany");
  return (
    <div className="w-60">
      <WorkspaceSwitcher
        label="Site"
        value={site}
        onValueChange={setSite}
        workspaces={[
          { id: "albany", label: "Albany Plant", description: "214 people" },
          { id: "providence", label: "Providence Depot", description: "38 people" },
          { id: "denver", label: "Denver Office", description: "12 people" },
        ]}
      />
    </div>
  );
}
