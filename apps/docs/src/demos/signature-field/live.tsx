import { Field, TextInput } from "@vera-ui/react";
import { SignatureField } from "@vera-ui/signature";
import { inkOf } from "../ink";

export default function Example() {
  return (
    <div className="grid w-[36rem] max-w-full items-start gap-5 md:grid-cols-2">
      <Field label="Vehicle">
        <TextInput defaultValue="Van 07" />
      </Field>
      <Field label="Kilometers at Return">
        <TextInput defaultValue="48,210" />
      </Field>
      <Field label="Driver Signature">
        <SignatureField
          label="Driver Signature"
          statement="I return the van clean and with a full tank."
        />
      </Field>
      <Field label="Supervisor Signature">
        <SignatureField label="Supervisor Signature" defaultValue={inkOf(2)} />
      </Field>
    </div>
  );
}
