import { Person, SelectPanel } from "@vera-ui/react";
import { faces } from "../pictures";

const pictures: Record<string, string> = { nicole: faces.nicole, tom: faces.tom };

export default function Example() {
  return (
    <SelectPanel
      label="Assignees"
      items={[
        { value: "nicole", label: "Nicole Parker", description: "Payroll Officer" },
        { value: "tom", label: "Tom Beckett", description: "Warehouse Lead" },
        { value: "isabel", label: "Isabel Shaw", description: "Warehouse" },
      ]}
      renderItem={(option) => (
        <Person
          size="sm"
          name={option.label}
          description={option.description}
          image={pictures[option.value]}
        />
      )}
    />
  );
}
