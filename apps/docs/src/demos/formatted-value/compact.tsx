import { FormattedValue } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="type-heading-04">
      <FormattedValue value={1240000} type="currency" compact />
    </p>
  );
}
