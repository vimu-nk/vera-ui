import { Field, TextArea } from "@vera-ui/react";

export default function Example() {
  return (
    <Field
      label="What Happened?"
      description="Name the van and the place."
      className="w-80 max-w-full"
    >
      <TextArea placeholder="The van would not start at the depot in Albany." />
    </Field>
  );
}
