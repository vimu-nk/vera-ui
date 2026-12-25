import { DatePicker, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field
      label="Delivery Day"
      description="Monday to Friday, until the end of January."
      className="w-72"
    >
      <DatePicker
        min={new Date(2027, 0, 4)}
        max={new Date(2027, 0, 29)}
        disabledDays={{ dayOfWeek: [0, 6] }}
      />
    </Field>
  );
}
