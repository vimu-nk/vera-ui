import { Button, Field, Form, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Form
      className="flex w-60 flex-col gap-4"
      errorSummary={false}
      onSubmit={(event) => event.preventDefault()}
    >
      <Field label="Name">
        <TextInput required />
      </Field>
      <Button type="submit" className="self-start">
        Save Contact
      </Button>
    </Form>
  );
}
