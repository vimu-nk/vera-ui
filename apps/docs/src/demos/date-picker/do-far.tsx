import { DatePicker, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Date of Birth" className="w-60">
      <DatePicker defaultValue={new Date(1991, 2, 4)} />
    </Field>
  );
}
