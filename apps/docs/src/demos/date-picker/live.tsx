import { DatePicker, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="First Day at Work" className="w-64">
      <DatePicker defaultValue={new Date(2027, 0, 4)} />
    </Field>
  );
}
