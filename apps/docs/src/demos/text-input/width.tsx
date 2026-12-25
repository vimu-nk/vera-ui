import { Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Field label="Street">
        <TextInput autoComplete="street-address" defaultValue="18 Canal Street" />
      </Field>
      <Field label="ZIP Code">
        <TextInput autoComplete="postal-code" width={8} defaultValue="12207" />
      </Field>
    </div>
  );
}
