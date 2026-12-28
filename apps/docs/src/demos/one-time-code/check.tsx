import { Field, OneTimeCode, type OneTimeCodeStatus } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [status, setStatus] = useState<OneTimeCodeStatus>("idle");
  const check = async (code: string) => {
    setStatus("checking");
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setStatus(code === "123456" ? "accepted" : "wrong");
  };
  return (
    <Field label="Code from the Message" description={'Try "123456".'}>
      <OneTimeCode
        status={status}
        onValueChange={() => setStatus("idle")}
        onValueComplete={check}
      />
    </Field>
  );
}
