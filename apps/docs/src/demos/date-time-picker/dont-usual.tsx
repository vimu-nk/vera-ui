import { DateTimePicker, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Date of Birth">
      <DateTimePicker timeZone="America/New_York" />
    </Field>
  );
}
