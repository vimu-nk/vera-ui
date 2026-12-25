import { TargetBar } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-96 max-w-full flex-col gap-8">
      <TargetBar label="Students Enrolled" value={1312} target={1250} />
      <TargetBar
        label="Travel Budget"
        value={29_500}
        target={40_000}
        goal="limit"
        format={{ type: "currency", compact: true }}
      />
      <TargetBar
        label="Overtime Budget"
        value={34_800}
        target={32_000}
        goal="limit"
        format={{ type: "currency", compact: true }}
      />
    </div>
  );
}
