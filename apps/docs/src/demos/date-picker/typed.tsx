import { DatePicker, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field
      label="Date of Birth"
      description='Try "4 mar 1991", then leave the field.'
      className="w-64"
    >
      <DatePicker />
    </Field>
  );
}
