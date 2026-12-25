import { LoadingBar } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="relative w-80 max-w-full overflow-hidden rounded-container border border-border-subtle-01 bg-layer-01 p-4">
      <LoadingBar loading label="Loading Orders" className="absolute inset-x-0 top-0" />
      <p className="type-heading-compact-01">38 Open Orders</p>
      <p className="type-body-01 text-text-secondary">The newest is from Providence.</p>
    </div>
  );
}
