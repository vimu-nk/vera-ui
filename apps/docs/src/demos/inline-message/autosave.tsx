import { Field, InlineMessage, TextArea } from "@vera-ui/react";
import { useRef, useState } from "react";

export default function Example() {
  const [state, setState] = useState<"saving" | "saved" | null>(null);
  const timer = useRef(0);
  return (
    <Field label="Note for the Next Shift" className="w-80 max-w-full">
      <TextArea
        rows={2}
        defaultValue="Bay 2 needs a new lamp."
        onChange={() => {
          setState("saving");
          clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setState("saved"), 900);
        }}
      />
      <div className="min-h-5">
        {state && (
          <InlineMessage state={state}>{state === "saving" ? "Saving" : "Saved"}</InlineMessage>
        )}
      </div>
    </Field>
  );
}
