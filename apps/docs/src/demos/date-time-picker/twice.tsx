import { DateTimePicker, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="End of the Night Shift">
      <DateTimePicker defaultValue={new Date("2027-11-07T05:30:00Z")} timeZone="America/New_York" />
    </Field>
  );
}
