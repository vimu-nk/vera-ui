import { RadioGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <RadioGroup
      label="Fuel"
      orientation="horizontal"
      defaultValue="electric"
      options={[
        { value: "diesel", label: "Diesel" },
        { value: "hybrid", label: "Hybrid" },
        { value: "electric", label: "Electric" },
      ]}
    />
  );
}
