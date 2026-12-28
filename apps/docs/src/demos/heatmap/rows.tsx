import { Heatmap } from "@vera-ui/react";
import { useState } from "react";

const students = [
  { id: "48213", name: "Neil Parker", points: [7, 4, 9, 6] },
  { id: "51877", name: "Neil Parker", points: [9, 8, 10, 7] },
  { id: "50342", name: "Diana Foster", points: [5, 9, 6, 8] },
];

export default function Example() {
  const [open, setOpen] = useState<string | null>("48213");
  return (
    <div className="w-full">
      <Heatmap
        label="Points by Question"
        valueLabel="Points"
        format={{ type: "percent" }}
        columns={["Question 1", "Question 2", "Question 3", "Question 4"]}
        rows={students.map(({ id, name, points }) => ({
          id,
          label: name,
          description: `ID ${id}`,
          values: points.map((each) => each / 10),
          texts: points.map((each) => `${each} of 10`),
        }))}
        selectedRow={open}
        onRowSelect={setOpen}
      />
      <p className="mt-4 type-body-01">The answers of ID {open} go here.</p>
    </div>
  );
}
