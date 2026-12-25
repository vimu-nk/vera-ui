import { Button } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button count={12}>Review Requests</Button>
      <Button variant="secondary" count={240}>
        Overdue Invoices
      </Button>
    </div>
  );
}
