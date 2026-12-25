import { DateTimePicker, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Meeting" description="Choose a day. We suggest 9:00 AM.">
      <DateTimePicker usualTime="09:00" timeZone="America/New_York" />
    </Field>
  );
}
