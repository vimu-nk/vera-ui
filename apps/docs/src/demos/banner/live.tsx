import { Banner, Button } from "@vera-ui/react";

export default function Example() {
  return (
    <Banner
      title="Scheduled Maintenance"
      actions={
        <Button size="sm" variant="ghost">
          What Changes
        </Button>
      }
      onDismiss={() => undefined}
    >
      Vera Works is offline on Sunday from 2:00 to 4:00 AM.
    </Banner>
  );
}
