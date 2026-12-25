import { CheckboxGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <CheckboxGroup
      label="Working Days"
      orientation="horizontal"
      defaultValue={["mon", "tue", "wed"]}
      options={[
        { value: "mon", label: "Mon" },
        { value: "tue", label: "Tue" },
        { value: "wed", label: "Wed" },
        { value: "thu", label: "Thu" },
        { value: "fri", label: "Fri" },
      ]}
    />
  );
}
