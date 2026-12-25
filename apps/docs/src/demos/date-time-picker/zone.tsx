import { DateTimePicker, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-col gap-4">
      <Field label="Leaves New York">
        <DateTimePicker
          defaultValue={new Date("2027-01-04T12:00:00Z")}
          timeZone="America/New_York"
        />
      </Field>
      <Field label="Lands in Los Angeles">
        <DateTimePicker
          defaultValue={new Date("2027-01-04T20:05:00Z")}
          timeZone="America/Los_Angeles"
        />
      </Field>
    </div>
  );
}
