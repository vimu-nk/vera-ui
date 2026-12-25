import { Field, FormLayout, FormRow, FormSection, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <FormLayout>
      <FormSection title="Company" description="As it is written on your business license.">
        <Field label="Company Name" required>
          <TextInput defaultValue="Vera Works" />
        </Field>
        <FormRow>
          <Field label="Business Number">
            <TextInput defaultValue="08124417" />
          </Field>
          <Field label="Tax ID" optional>
            <TextInput />
          </Field>
        </FormRow>
      </FormSection>
      <FormSection title="Address" description="Letters and deliveries go here.">
        <Field label="Street">
          <TextInput defaultValue="42 Baltimore Road" />
        </Field>
        <FormRow>
          <Field label="City">
            <TextInput defaultValue="New York" />
          </Field>
          <Field label="ZIP Code">
            <TextInput defaultValue="10011" width={8} />
          </Field>
        </FormRow>
      </FormSection>
    </FormLayout>
  );
}
