import { Button, ErrorBoundary } from "@vera-ui/react";
import { useState } from "react";

function Attendance({ broken }: { broken: boolean }) {
  if (broken) throw new Error("Attendance has no totals");
  return <p className="p-4 type-body-01">196 of 212 people are at work today.</p>;
}

export default function Example() {
  const [broken, setBroken] = useState(false);
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      <section className="rounded-container border border-border-subtle-01 bg-layer-01">
        <ErrorBoundary title="Attendance Couldn't Load" resetKeys={[broken]}>
          <Attendance broken={broken} />
        </ErrorBoundary>
      </section>
      <Button size="sm" variant="secondary" onClick={() => setBroken(!broken)}>
        {broken ? "Repair It" : "Break It"}
      </Button>
    </div>
  );
}
