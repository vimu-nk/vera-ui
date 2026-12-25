import { ActionBar, Button, Container, Field, Page, PageHeader, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Page
      width="form"
      header={<PageHeader title="Company Details" description="Used on invoices and pay stubs." />}
      footer={
        <ActionBar>
          <Button variant="secondary">Cancel</Button>
          <Button>Save Changes</Button>
        </ActionBar>
      }
    >
      <Container title="Company">
        <div className="grid gap-4">
          <Field label="Company Name">
            <TextInput defaultValue="Vera Works" />
          </Field>
          <Field label="Business Number">
            <TextInput defaultValue="08124417" />
          </Field>
        </div>
      </Container>
      <Container title="Address">
        <div className="grid gap-4">
          <Field label="Street">
            <TextInput defaultValue="42 Baltimore Road" />
          </Field>
          <Field label="City">
            <TextInput defaultValue="New York" />
          </Field>
        </div>
      </Container>
    </Page>
  );
}
