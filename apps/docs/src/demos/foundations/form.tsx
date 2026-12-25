import { Button, Field, Form, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Form onFormSubmit={() => {}} className="w-80 max-w-full">
      <Field name="plate" label="License Plate" required>
        <TextInput width={12} />
      </Field>
      <Field name="email" label="Driver's Email" description="We send the trip here." required>
        <TextInput type="email" />
      </Field>
      <Button type="submit">Add Vehicle</Button>
    </Form>
  );
}
