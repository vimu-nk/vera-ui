import { Field, FormLayout, FormSection, NumberInput, TextArea } from "@vera-ui/react";

export default function Example() {
  return (
    <FormLayout sectionTitle="above" className="max-w-lg">
      <FormSection title="Invoices" description="New invoices start with these.">
        <Field label="Days to Pay" description="Counted from the date of the invoice.">
          <NumberInput defaultValue={30} width={5} min={0} />
        </Field>
        <Field label="Note at the Bottom" optional>
          <TextArea rows={2} defaultValue="Thank you for your business." />
        </Field>
      </FormSection>
    </FormLayout>
  );
}
