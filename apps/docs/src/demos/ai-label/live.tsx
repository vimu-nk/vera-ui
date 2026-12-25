import { AiLabel } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex max-w-md flex-col gap-2 rounded-container border border-border-subtle-01 bg-layer-01 p-4">
      <div className="flex items-center justify-between">
        <h3 className="type-heading-compact-01">This Week in the Workshop</h3>
        <AiLabel explanation="Written from 31 repair orders. Check the numbers before you share them." />
      </div>
      <p className="type-body-01">
        Brakes took a third of the time. Bay 2 was free for a day and a half.
      </p>
    </div>
  );
}
