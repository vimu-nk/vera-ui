import { CountryPicker } from "@vera-ui/phone";
import { Field } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Flag Only">
        <CountryPicker defaultValue="CA" mark="flag" />
      </Field>
      <Field label="Flag and Letters">
        <CountryPicker defaultValue="CA" mark="both" />
      </Field>
    </div>
  );
}
