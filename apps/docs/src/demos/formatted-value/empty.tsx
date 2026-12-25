import { FormattedValue } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-8 type-body-02">
      <FormattedValue value={null} type="currency" />
      <FormattedValue value={0} type="currency" />
    </div>
  );
}
