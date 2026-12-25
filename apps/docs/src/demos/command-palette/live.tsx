import { Package, Plus, Users } from "@phosphor-icons/react";
import { Button, CommandPalette } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open the Palette</Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        shortcut={null}
        items={[
          { id: "orders", label: "Orders", group: "Pages", icon: Package },
          { id: "people", label: "Employees", group: "Pages", icon: Users, keywords: ["staff"] },
          { id: "new", label: "New Order", group: "Actions", icon: Plus, shortcut: ["mod", "n"] },
          {
            id: "leave",
            label: "Ask for Leave",
            group: "Actions",
            keywords: ["holiday", "vacation"],
          },
          { id: "4471", label: "Order 4471", group: "Recent", hint: "Albany" },
        ]}
      />
    </>
  );
}
