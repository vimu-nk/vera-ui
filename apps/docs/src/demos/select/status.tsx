import { Field, Select } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-4">
      <Field label="Payment" className="w-48">
        <Select
          defaultValue="overdue"
          items={[
            { value: "paid", label: "Paid", tone: "success" },
            { value: "waiting", label: "Waiting", tone: "info" },
            { value: "overdue", label: "Overdue", tone: "danger" },
          ]}
        />
      </Field>
      <Field label="Team" className="w-48">
        <Select
          defaultValue="night"
          items={[
            { value: "day", label: "Day Shift", color: "yellow" },
            { value: "night", label: "Night Shift", color: "purple" },
            { value: "office", label: "Office", color: "teal" },
          ]}
        />
      </Field>
    </div>
  );
}
