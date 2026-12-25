import { Spinner } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="flex items-center gap-2 type-body-01" role="status">
      <Spinner size="sm" />
      Looking for free bays
    </p>
  );
}
