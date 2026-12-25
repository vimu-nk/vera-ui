import { Tree } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [checked, setChecked] = useState(["read-pay", "read-leave"]);
  return (
    <Tree
      checkable
      label="Rights"
      className="w-72"
      checked={checked}
      onCheckedChange={setChecked}
      defaultExpanded={["read", "change"]}
      items={[
        {
          id: "read",
          label: "Read",
          children: [
            { id: "read-pay", label: "Pay" },
            { id: "read-leave", label: "Leave" },
          ],
        },
        {
          id: "change",
          label: "Change",
          children: [
            { id: "change-pay", label: "Pay" },
            { id: "change-leave", label: "Leave" },
          ],
        },
      ]}
    />
  );
}
