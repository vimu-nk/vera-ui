import { Field, Fieldset, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Fieldset legend="Home Address" className="w-80 max-w-full">
      <Field label="Street">
        <TextInput defaultValue="18 Canal Street" />
      </Field>
      <div className="grid grid-cols-[1fr_7rem] gap-4">
        <Field label="City">
          <TextInput defaultValue="Albany" />
        </Field>
        <Field label="ZIP Code">
          <TextInput defaultValue="12207" />
        </Field>
      </div>
    </Fieldset>
  );
}
