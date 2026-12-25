import { Button, type RepeatScope, RepeatScopeDialog } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<RepeatScope>();
  const words = {
    this: "Only this one moves.",
    following: "This and all later ones move.",
    all: "All of them move.",
  };
  return (
    <div className="flex flex-col items-start gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Move the Team Meeting
      </Button>
      <p aria-live="polite" className="min-h-5 type-body-compact-01">
        {chosen && words[chosen]}
      </p>
      <RepeatScopeDialog
        open={open}
        onOpenChange={setOpen}
        title="Team Meeting"
        onChoose={setChosen}
      />
    </div>
  );
}
