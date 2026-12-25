import { Field, RepeatPicker } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Repeats" className="w-80 max-w-full">
      <RepeatPicker start="2027-01-13" defaultValue={{ every: 1, unit: "week" }} />
    </Field>
  );
}
