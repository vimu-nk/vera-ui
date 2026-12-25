import { Button } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button variant="ghost">Cancel</Button>
      <Button variant="secondary">Save Draft</Button>
      <Button>Send for Approval</Button>
    </div>
  );
}
