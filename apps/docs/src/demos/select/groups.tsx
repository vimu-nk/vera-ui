import { Field, Select } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Approver" className="w-72">
      <Select
        defaultValue="diana"
        items={[
          {
            label: "Finance",
            options: [
              { value: "diana", label: "Diana Foster", description: "Head of Finance" },
              { value: "simon", label: "Simon Webb", description: "Payroll Lead" },
            ],
          },
          {
            label: "Operations",
            options: [
              { value: "arthur", label: "Arthur Reed", description: "Night Shift, Albany" },
              { value: "grace", label: "Grace Oakley", description: "Training School" },
            ],
          },
        ]}
      />
    </Field>
  );
}
