import { Field, OneTimeCode } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [state, setState] = useState<"typing" | "wrong" | "right">("typing");
  return (
    <div className="h-28">
      <Field
        label="Code from the Message"
        description={state === "right" ? "That's it. You're signed in." : 'Try "123456".'}
        error={state === "wrong" ? "This code doesn't match. Check the newest message." : undefined}
      >
        <OneTimeCode
          onValueChange={() => setState("typing")}
          onValueComplete={(code) => setState(code === "123456" ? "right" : "wrong")}
        />
      </Field>
    </div>
  );
}
