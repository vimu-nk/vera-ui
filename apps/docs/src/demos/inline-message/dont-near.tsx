import { InlineMessage, Switch } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-8">
      <Switch label="Overtime Alerts" defaultChecked />
      <InlineMessage state="saved" fadeAfter={0} className="self-end">
        Saved
      </InlineMessage>
    </div>
  );
}
