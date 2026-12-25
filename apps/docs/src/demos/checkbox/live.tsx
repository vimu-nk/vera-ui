import { CheckboxGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <CheckboxGroup
      label="Remind Me About"
      defaultValue={["pay-stubs", "shifts"]}
      options={[
        { value: "pay-stubs", label: "New Pay Stubs" },
        { value: "shifts", label: "Shift Changes", description: "Only for the next seven days." },
        { value: "news", label: "Company News" },
      ]}
    />
  );
}
