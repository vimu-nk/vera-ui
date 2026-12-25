import { Lozenge } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Lozenge tone="danger" appearance="subtle">
        Overdue
      </Lozenge>
      <Lozenge tone="danger" appearance="bold">
        Overdue
      </Lozenge>
      <Lozenge tone="danger" appearance="outline">
        Overdue
      </Lozenge>
    </div>
  );
}
