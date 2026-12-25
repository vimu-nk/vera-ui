import { InlineMessage, Switch } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-center gap-3">
      <Switch label="Overtime Alerts" defaultChecked />
      <InlineMessage state="saved" fadeAfter={0}>
        Saved
      </InlineMessage>
    </div>
  );
}
