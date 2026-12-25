import { InlineMessage, Switch } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [state, setState] = useState<"saving" | "saved">();
  const save = () => {
    setState("saving");
    setTimeout(() => setState("saved"), 900);
  };
  return (
    <div className="grid w-80 max-w-full gap-3">
      <Switch
        label="Weekly Summary"
        description="Every Monday at 8:00 AM, by email."
        defaultChecked
        onCheckedChange={save}
      />
      <div className="h-5">
        {state && (
          <InlineMessage state={state}>{state === "saving" ? "Saving" : "Saved"}</InlineMessage>
        )}
      </div>
    </div>
  );
}
