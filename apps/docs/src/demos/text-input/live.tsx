import { Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Employee ID" description="It is on the back of the badge." className="w-72">
      <TextInput placeholder="VW-0417" clearable />
    </Field>
  );
}
