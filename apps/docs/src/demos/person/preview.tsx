import { KeyValueList, Person } from "@vera-ui/react";
import { faces } from "../pictures";

export default function Example() {
  return (
    <Person
      name="Grace Oakley"
      description="HR Partner"
      image={faces.grace}
      href="/people/grace-oakley"
      preview={
        <KeyValueList
          layout="beside"
          items={[
            { label: "Office", value: "Raleigh" },
            { label: "Phone", value: "(919) 555-0118" },
          ]}
        />
      }
    />
  );
}
