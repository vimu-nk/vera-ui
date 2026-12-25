import { Button, CommandPalette } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState("nobody yet");
  const people = ["Nicole Parker", "Arthur Reed", "Grace Oakley"];
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="type-body-01">Order 4471 belongs to {who}.</p>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open the Palette
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        shortcut={null}
        items={[
          {
            id: "assign",
            label: "Assign Order To",
            children: people.map((name) => ({
              id: name,
              label: name,
              onSelect: () => setWho(name),
            })),
          },
          { id: "print", label: "Print Order" },
        ]}
      />
    </div>
  );
}
