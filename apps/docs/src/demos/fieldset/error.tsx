import { Field, Fieldset, TimeInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Fieldset legend="Break" error="The break ends before it starts." className="w-80 max-w-full">
      <div className="grid grid-cols-2 gap-4">
        <Field label="From">
          <TimeInput defaultValue="13:00" />
        </Field>
        <Field label="To">
          <TimeInput defaultValue="12:30" />
        </Field>
      </div>
    </Fieldset>
  );
}
