import { Button } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="me-auto type-heading-04">Orders</span>
      <Button>New Order</Button>
      <Button>Import</Button>
      <Button>Export</Button>
    </div>
  );
}
