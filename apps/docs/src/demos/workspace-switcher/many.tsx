import { WorkspaceSwitcher } from "@vera-ui/react";
import { useState } from "react";

const cities = {
  East: ["Albany", "Baltimore", "New York", "Providence", "Raleigh"],
  West: ["Denver", "Los Angeles", "Phoenix", "Seattle"],
};
const branches = Object.entries(cities).flatMap(([group, names]) =>
  names.map((label) => ({ id: label, label, group })),
);

export default function Example() {
  const [branch, setBranch] = useState("Albany");
  return (
    <div className="w-60">
      <WorkspaceSwitcher
        label="Branch"
        value={branch}
        onValueChange={setBranch}
        workspaces={branches}
      />
    </div>
  );
}
