import { RadioGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <RadioGroup
      label="Pay Frequency"
      defaultValue="month"
      options={[
        { value: "week", label: "Every Week" },
        { value: "two-weeks", label: "Every Two Weeks" },
        { value: "month", label: "Every Month" },
      ]}
    />
  );
}
