import { Button, Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-60 flex-col gap-4">
      <Field label="Name">
        <TextInput />
      </Field>
      <Button disabled className="self-start">
        Save Contact
      </Button>
    </div>
  );
}
