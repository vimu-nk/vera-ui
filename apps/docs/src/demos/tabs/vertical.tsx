import { Tabs } from "@vera-ui/react";

export default function Example() {
  return (
    <Tabs
      orientation="vertical"
      aria-label="Alerts"
      className="w-[28rem] max-w-full"
      items={[
        { value: "email", label: "Email", content: "One email a day, at 7:00 AM." },
        { value: "phone", label: "Phone", content: "Only for critical alerts." },
        { value: "app", label: "In the App", content: "Everything that concerns your depot." },
      ]}
    />
  );
}
