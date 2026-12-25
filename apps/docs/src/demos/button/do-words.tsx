import { Button } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="max-w-72">
      <p className="mb-4 type-body-01">Delete invoice INV-2041? You can't undo this.</p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary">Keep Invoice</Button>
        <Button variant="danger">Delete Invoice</Button>
      </div>
    </div>
  );
}
