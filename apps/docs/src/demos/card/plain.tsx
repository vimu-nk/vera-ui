import { Student, Truck } from "@phosphor-icons/react";
import { Card, CardGrid, Lozenge } from "@vera-ui/react";

export default function Example() {
  return (
    <CardGrid label="Courses" minWidth={220}>
      <Card
        icon={Student}
        eyebrow="ACC 201"
        title="Management Accounting"
        description="Costing, budgets and reading a set of accounts."
        href="/courses/acc-201"
        status={<Lozenge tone="success">Open</Lozenge>}
      />
      <Card
        icon={Truck}
        eyebrow="OPS 110"
        title="Safe Loading"
        description="Half a day for drivers and store keepers."
        href="/courses/ops-110"
        status={<Lozenge>Full</Lozenge>}
      />
    </CardGrid>
  );
}
