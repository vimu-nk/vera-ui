import { Spinner } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-center gap-2 rounded-control bg-interactive px-4 py-2 type-body-01 text-text-on-color">
      <Spinner size="sm" inherit />
      Sending 212 pay stubs
    </div>
  );
}
