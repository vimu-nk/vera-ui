import { Button, Field, Form, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Form
      className="flex w-80 max-w-full flex-col gap-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <Field label="Full Name">
        <TextInput required />
      </Field>
      <Field label="Work Email">
        <TextInput required type="email" defaultValue="grace" />
      </Field>
      <Button type="submit" className="self-start">
        Add Employee
      </Button>
    </Form>
  );
}
