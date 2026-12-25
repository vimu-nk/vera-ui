import { Lozenge } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Lozenge tone="success">Approved</Lozenge>
      <Lozenge tone="warning">Awaiting Approval</Lozenge>
      <Lozenge tone="danger">Overdue</Lozenge>
    </div>
  );
}
