import { Button } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button>Cancel</Button>
      <Button>Save Draft</Button>
      <Button>Send for Approval</Button>
    </div>
  );
}
