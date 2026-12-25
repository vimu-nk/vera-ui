import { FormattedValue, InlineEdit, NumberInput } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [rate, setRate] = useState(18.5);
  return (
    <InlineEdit
      label="Hourly Rate"
      value={rate}
      onSave={setRate}
      validate={(value) => (value > 0 ? null : "Enter an amount above 0.")}
      display={(value) => <FormattedValue value={value} type="currency" />}
      editor={({ value, onValueChange, label, describedBy }) => (
        <NumberInput
          aria-label={label}
          aria-describedby={describedBy}
          value={value}
          onValueChange={(next) => onValueChange(next ?? 0)}
          prefix="$"
          steppers={false}
          width={8}
        />
      )}
    />
  );
}
