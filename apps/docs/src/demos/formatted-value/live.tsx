import { FormattedValue } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="type-heading-05">
      <FormattedValue value={128440.5} type="currency" />
    </p>
  );
}
