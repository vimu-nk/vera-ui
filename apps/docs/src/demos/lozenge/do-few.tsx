import { Lozenge } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Lozenge>Paid</Lozenge>
      <Lozenge>Paid</Lozenge>
      <Lozenge tone="danger">Overdue</Lozenge>
      <Lozenge>Paid</Lozenge>
    </div>
  );
}
