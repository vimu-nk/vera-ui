import { Spinner } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex h-24 w-56 items-center justify-center rounded-container border border-border-subtle-01 bg-layer-01">
      <Spinner label="Loading Hours" />
    </div>
  );
}
