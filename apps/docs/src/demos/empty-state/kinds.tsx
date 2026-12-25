import { EmptyState } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(["no-results", "all-done", "no-access", "error"] as const).map((kind) => (
        <div key={kind} className="rounded-container border border-border-subtle-01 bg-layer-01">
          <EmptyState kind={kind} size="sm" headingLevel={4} />
        </div>
      ))}
    </div>
  );
}
