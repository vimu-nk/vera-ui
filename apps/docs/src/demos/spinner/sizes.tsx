import { Spinner } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-center gap-6">
      <Spinner size="xs" label="Loading" />
      <Spinner size="sm" label="Loading" />
      <Spinner size="md" label="Loading" />
      <Spinner size="lg" label="Loading" />
      <Spinner size="xl" label="Loading" />
    </div>
  );
}
