import { Field, TextInput, Wizard, type WizardStep } from "@vera-ui/react";

const steps: WizardStep[] = ["Company", "Address", "Bank", "People", "Logo"].map((label) => ({
  id: label.toLowerCase(),
  label,
  optional: label === "Logo",
  content: (
    <Field label={`${label} Name`} name={label}>
      <TextInput />
    </Field>
  ),
}));

export default function Example() {
  return (
    <Wizard
      label="Set Up Your Company"
      stepsPosition="side"
      defaultStep="bank"
      steps={steps}
      finishLabel="Open Vera Works"
      onFinish={() => undefined}
    />
  );
}
