import { Button } from "@vera-ui/react";
import { useState } from "react";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export default function Example() {
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");
  const send = async () => {
    setState("sending");
    await wait(1800);
    setState("sent");
    await wait(2500);
    setState("ready");
  };
  return (
    <Button loading={state === "sending"} onClick={send}>
      {state === "sending"
        ? "Sending Pay Stubs"
        : state === "sent"
          ? "Pay Stubs Sent"
          : "Send Pay Stubs"}
    </Button>
  );
}
