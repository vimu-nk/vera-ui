import { Button, Field, Form, TextInput } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  return (
    <Form
      className="flex w-80 max-w-full flex-col gap-4"
      errorSummary={false}
      errors={errors}
      onSubmit={async (event) => {
        event.preventDefault();
        await new Promise((done) => setTimeout(done, 600));
        setErrors({ badge: "Arthur Reed already has this badge." });
      }}
    >
      <Field label="Badge Number" name="badge">
        <TextInput required defaultValue="VW-0417" />
      </Field>
      <Button type="submit" className="self-start">
        Give Out Badge
      </Button>
    </Form>
  );
}
