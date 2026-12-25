import { Field, TextArea } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Message to the Team" className="w-80 max-w-full">
      <TextArea
        maxCount={80}
        defaultValue="The cafeteria closes at two on Friday, so please order before noon."
      />
    </Field>
  );
}
