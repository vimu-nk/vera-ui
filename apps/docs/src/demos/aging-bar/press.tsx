import { AgingBar, ageSteps } from "@vera-ui/react";
import { useState } from "react";
import { MONEY } from "../business";

const invoices = Array.from({ length: 48 }, (_, i) => ({
  number: `INV-${2100 + i}`,
  due: new Date(Date.UTC(2027, 0, 10) - i * i * 86_400_000 * 0.07).toISOString().slice(0, 10),
  amount: 400 + ((i * 7919) % 460) * 10,
}));
const steps = ageSteps(invoices, {
  date: (invoice) => invoice.due,
  value: (invoice) => invoice.amount,
  today: "2026-12-22",
});

export default function Example() {
  const [at, setAt] = useState(3);
  const inside = steps[at]?.items ?? [];
  return (
    <div className="flex flex-col gap-4">
      <AgingBar
        label="Unpaid Invoices by Age"
        steps={steps}
        format={MONEY}
        unit={["invoice", "invoices"]}
        selected={at}
        onSelect={(_, index) => setAt(index)}
      />
      <p className="type-body-compact-01 text-text-secondary">
        {inside
          .slice(0, 6)
          .map((invoice) => invoice.number)
          .join(", ")}
        {inside.length > 6 && ` and ${inside.length - 6} more`}
      </p>
    </div>
  );
}
