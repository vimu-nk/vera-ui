import { Button } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="max-w-72">
      <p className="mb-4 type-body-01">Are you sure?</p>
      <div className="flex justify-end gap-2">
        <Button variant="secondary">No</Button>
        <Button variant="danger">Yes</Button>
      </div>
    </div>
  );
}
