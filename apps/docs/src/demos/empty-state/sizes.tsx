import { EmptyState } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <EmptyState kind="all-done" size="sm" headingLevel={4} title="No Open Repairs">
        Everything is back on the road.
      </EmptyState>
      <EmptyState kind="all-done" size="md" headingLevel={4} title="No Open Repairs">
        Everything is back on the road.
      </EmptyState>
    </div>
  );
}
