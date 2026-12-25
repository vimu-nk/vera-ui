import { DateTimePicker, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Arrival">
      <DateTimePicker
        defaultValue={new Date("2027-01-04T09:30:00-05:00")}
        timeZone="America/New_York"
      />
    </Field>
  );
}
