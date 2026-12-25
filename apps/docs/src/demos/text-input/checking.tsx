import { Field, TextInput } from "@vera-ui/react";
import { useState } from "react";

const TAKEN = ["albany-depot", "new-york"];

export default function Example() {
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "checking" | "free" | "taken">("idle");
  const check = async () => {
    if (!name) return setState("idle");
    setState("checking");
    await new Promise((done) => setTimeout(done, 900));
    setState(TAKEN.includes(name) ? "taken" : "free");
  };
  return (
    <Field
      className="w-72"
      label="Page Name"
      description={
        state === "free" ? "Nobody has it yet." : 'Try "albany-depot", then leave the field.'
      }
      error={state === "taken" ? "Another depot uses this name. Try adding the city." : undefined}
    >
      <TextInput
        value={name}
        loading={state === "checking"}
        onChange={(event) => setName(event.target.value)}
        onBlur={check}
      />
    </Field>
  );
}
