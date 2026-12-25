import { Button, DatePicker, Field, Form, TextArea } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [sent, setSent] = useState(false);
  return (
    <Form
      className="flex w-80 max-w-full flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <Field label="First Day Away">
        <DatePicker required defaultValue={new Date(2027, 1, 8)} />
      </Field>
      <Field label="Reason" optional>
        <TextArea rows={2} />
      </Field>
      <Button type="submit" className="self-start">
        {sent ? "Request Sent" : "Send Request"}
      </Button>
    </Form>
  );
}
