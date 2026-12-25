import { Switch } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Switch
        labelPosition="start"
        label="Quiet Hours"
        description="From 10:00 PM to 6:00 AM."
        defaultChecked
      />
      <Switch labelPosition="start" label="Sound" />
      <Switch labelPosition="start" label="Daily Summary" defaultChecked />
    </div>
  );
}
