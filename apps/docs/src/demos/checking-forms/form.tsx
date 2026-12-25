import { Button, Field, Form, NumberInput, Result, TextInput } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [sent, setSent] = useState(false);
  return sent ? (
    <Result
      status="success"
      title="Claim Sent"
      headingLevel={3}
      actions={
        <Button variant="secondary" onClick={() => setSent(false)}>
          Another Claim
        </Button>
      }
    >
      Martin Gardner looks at it by Friday.
    </Result>
  ) : (
    <Form className="grid w-96 max-w-full gap-4" onFormSubmit={() => setSent(true)}>
      <Field
        label="What Was It For?"
        name="reason"
        required
        messages={{ valueMissing: "Say in a few words what you paid for." }}
      >
        <TextInput />
      </Field>
      <Field
        label="Amount"
        name="amount"
        description="As on the receipt."
        required
        messages={{ valueMissing: "Enter the amount, such as 42.50." }}
      >
        <NumberInput min={0.01} step={0.01} />
      </Field>
      <Field
        label="Your Email"
        name="email"
        required
        messages={{
          valueMissing: "Enter your email.",
          typeMismatch: "Enter an email with an @, such as tom@example.com.",
        }}
      >
        <TextInput type="email" />
      </Field>
      <Button type="submit" className="justify-self-start">
        Send Claim
      </Button>
    </Form>
  );
}
