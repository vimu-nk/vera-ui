import { Button, Field, OneTimeCode } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Field label="Code" description="We sent it to nicole@vera-works.example.">
        <OneTimeCode length={4} />
      </Field>
      <Button size="sm" variant="ghost">
        Send a New Code
      </Button>
    </div>
  );
}
