import { FormattedValue } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-8 type-body-02">
      <FormattedValue value={48210} type="unit" unit="kilometer" />
      <FormattedValue value={-18.5} type="unit" unit="celsius" />
      <FormattedValue value={7.5} type="unit" unit="hour" />
    </div>
  );
}
