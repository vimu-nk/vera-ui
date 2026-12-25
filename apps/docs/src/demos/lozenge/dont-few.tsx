import { Lozenge } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Lozenge tone="success" appearance="bold">
        Paid
      </Lozenge>
      <Lozenge tone="success" appearance="bold">
        Paid
      </Lozenge>
      <Lozenge tone="danger" appearance="bold">
        Overdue
      </Lozenge>
      <Lozenge tone="info" appearance="bold">
        Sent
      </Lozenge>
    </div>
  );
}
