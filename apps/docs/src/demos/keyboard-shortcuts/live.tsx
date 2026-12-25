import { Button, KeyboardShortcuts } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Show the Shortcuts</Button>
      <KeyboardShortcuts
        open={open}
        onOpenChange={setOpen}
        shortcut={null}
        groups={[
          {
            title: "General",
            shortcuts: [
              { label: "Search", keys: ["mod", "k"] },
              { label: "Save", keys: ["mod", "s"] },
            ],
          },
          {
            title: "Tables",
            shortcuts: [
              { label: "Next Row", keys: ["down"] },
              { label: "Select Row", keys: ["space"] },
              { label: "Select All", keys: ["mod", "a"] },
            ],
          },
        ]}
      />
    </>
  );
}
