import {
  Button,
  Checkbox,
  Field,
  FormRow,
  Result,
  TextInput,
  Wizard,
  type WizardStep,
} from "@vera-ui/react";
import { useState } from "react";

const text = (value: unknown) => (typeof value === "string" ? value : "");
const steps: WizardStep[] = [
  {
    id: "person",
    label: "Person",
    description: "Who is joining, as in their passport.",
    content: (
      <FormRow>
        <Field label="First Name" name="first" required>
          <TextInput />
        </Field>
        <Field label="Last Name" name="last" required>
          <TextInput />
        </Field>
      </FormRow>
    ),
    summary: (values) => [{ label: "Name", value: `${text(values.first)} ${text(values.last)}` }],
  },
  {
    id: "job",
    label: "Job",
    description: "What they will do here.",
    content: (
      <>
        <Field label="Job Title" name="title" required>
          <TextInput />
        </Field>
        <Checkbox name="visa" value="yes" label="Needs a Work Visa" />
      </>
    ),
    summary: (values) => [{ label: "Job Title", value: text(values.title) }],
  },
  {
    id: "visa",
    label: "Visa",
    applies: (values) => Boolean(values.visa),
    content: (
      <Field label="Passport Number" name="passport" required>
        <TextInput width={12} />
      </Field>
    ),
    summary: (values) => [{ label: "Passport Number", value: text(values.passport) }],
  },
];

export default function Example() {
  const [added, setAdded] = useState<string | null>(null);
  if (added)
    return (
      <Result
        status="success"
        title={`${added} Is on the Team`}
        actions={<Button onClick={() => setAdded(null)}>Add Another</Button>}
      />
    );
  return (
    <Wizard
      label="New Employee Steps"
      steps={steps}
      finishLabel="Add Employee"
      onFinish={(values) => setAdded(`${text(values.first)} ${text(values.last)}`)}
    />
  );
}
