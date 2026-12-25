import { Field, TextArea } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Handover Note" className="w-80 max-w-full">
      <TextArea
        rows={2}
        maxRows={6}
        defaultValue={
          "Bay 2 is free from ten.\nThe tires for BCL-9021 arrive at noon.\nPlease call Arthur Reed about the brake test."
        }
      />
    </Field>
  );
}
