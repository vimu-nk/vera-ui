import { Field, RepeatPicker } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Repeats" className="w-96 max-w-full">
      <RepeatPicker
        start="2027-01-11"
        defaultValue={{ every: 2, unit: "week", on: [1, 4], times: 10 }}
      />
    </Field>
  );
}
