import { ChangeList } from "@vera-ui/react";

export default function Example() {
  return (
    <ChangeList
      className="w-96 max-w-full"
      changes={[
        { label: "Job Title", before: "Clerk", after: "Senior Clerk" },
        { label: "Salary", before: "$31,200", after: "$34,800" },
        { label: "Line Manager", before: null, after: "Tom Beckett" },
      ]}
    />
  );
}
