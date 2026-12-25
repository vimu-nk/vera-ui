import { FormattedValue } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-8 type-body-02">
      <FormattedValue value={0.042} type="percent" signed />
      <FormattedValue value={-1200} type="currency" accounting />
    </div>
  );
}
