import { Switch } from "@vera-ui/react";

export default function Example() {
  return (
    <Switch
      className="w-80 max-w-full"
      label="Overtime Alerts"
      description="You hear about it when somebody passes 10 hours in a week."
      defaultChecked
    />
  );
}
