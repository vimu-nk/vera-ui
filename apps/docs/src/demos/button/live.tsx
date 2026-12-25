import { Button } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button>Approve Payroll</Button>
      <Button variant="secondary">Save for Later</Button>
    </div>
  );
}
