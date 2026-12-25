import { Button } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Send Invoice</Button>
      <Button variant="secondary">Preview</Button>
      <Button variant="subtle">Duplicate</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger">Delete Invoice</Button>
      <Button variant="danger-quiet">Remove Line</Button>
    </div>
  );
}
