import { Lozenge } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Lozenge tone="neutral">Draft</Lozenge>
      <Lozenge tone="info">Scheduled</Lozenge>
      <Lozenge tone="success">Paid</Lozenge>
      <Lozenge tone="warning">Due Today</Lozenge>
      <Lozenge tone="danger">Overdue</Lozenge>
      <Lozenge tone="discovery">New</Lozenge>
    </div>
  );
}
