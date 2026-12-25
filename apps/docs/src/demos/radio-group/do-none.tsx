import { RadioGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <RadioGroup
      label="First Aid Course"
      options={[
        { value: "basic", label: "Basic" },
        { value: "advanced", label: "Advanced" },
        { value: "none", label: "None Yet" },
      ]}
    />
  );
}
