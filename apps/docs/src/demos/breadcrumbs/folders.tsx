import { Breadcrumbs } from "@vera-ui/react";
import { useState } from "react";

const folders = ["Library", "Accounting", "Week 1"];

export default function Example() {
  const [depth, setDepth] = useState(folders.length);
  return (
    <Breadcrumbs
      items={folders
        .slice(0, depth)
        .map((label, at) => ({ label, onClick: () => setDepth(at + 1) }))}
    />
  );
}
