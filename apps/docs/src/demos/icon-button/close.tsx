import { CloseButton } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(true);
  if (!open)
    return (
      <button type="button" className="cursor-pointer underline" onClick={() => setOpen(true)}>
        Show it again
      </button>
    );
  return (
    <div className="flex w-80 max-w-full items-start gap-2 rounded-container border border-border-subtle-01 bg-layer-01 py-3 ps-4 pe-2">
      <p className="flex-1 type-body-01">The exam hall is closed on Friday for repairs.</p>
      <CloseButton label="Close Notice" onClick={() => setOpen(false)} />
    </div>
  );
}
