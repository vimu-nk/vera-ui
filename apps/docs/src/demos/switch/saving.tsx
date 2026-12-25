import { InlineMessage, Switch } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const change = async (next: boolean) => {
    setOn(next);
    setFailed(false);
    await new Promise((done) => setTimeout(done, 1200));
    // This example always fails, to show what people see then.
    setOn(!next);
    setFailed(true);
  };
  return (
    <div className="flex h-16 w-80 max-w-full flex-col gap-2">
      <Switch label="Share My Location" checked={on} onCheckedChange={change} />
      {failed && (
        <InlineMessage state="error">That didn't go through. It is still off.</InlineMessage>
      )}
    </div>
  );
}
