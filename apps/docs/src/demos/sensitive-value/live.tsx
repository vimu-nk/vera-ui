import { SensitiveValue } from "@vera-ui/react";

export default function Example() {
  return (
    <SensitiveValue
      label="Bank Account"
      value="60-16-13 31926819"
      ending="6819"
      copyText="60161331926819"
    />
  );
}
