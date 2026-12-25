import { SensitiveValue } from "@vera-ui/react";

export default function Example() {
  return (
    <SensitiveValue
      label="Salary"
      load={async () => {
        await new Promise((resolve) => setTimeout(resolve, 900));
        return "$38,400";
      }}
    />
  );
}
