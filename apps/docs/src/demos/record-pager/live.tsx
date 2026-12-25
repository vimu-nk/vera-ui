import { RecordPager, StepTransition } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const invoices = [
    "Brightwell Tires, $1,438",
    "Lansdowne Tea Traders, $312",
    "Camden Harbor, $2,905",
  ];
  const [at, setAt] = useState(0);
  return (
    <div className="grid w-80 max-w-full gap-4">
      <RecordPager
        noun="Invoice"
        position={at + 1}
        total={invoices.length}
        shortcuts={false}
        onPrevious={at > 0 ? () => setAt(at - 1) : undefined}
        onNext={at < invoices.length - 1 ? () => setAt(at + 1) : undefined}
      />
      <StepTransition step={at}>
        <p className="rounded-container border border-border-subtle-01 bg-layer-01 p-4 type-body-01">
          {invoices[at]}
        </p>
      </StepTransition>
    </div>
  );
}
