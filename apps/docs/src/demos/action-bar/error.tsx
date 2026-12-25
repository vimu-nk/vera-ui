import { ActionBar, Button } from "@vera-ui/react";

export default function Example() {
  return (
    <ActionBar error="2 fields need your attention.">
      <Button variant="secondary">Cancel</Button>
      <Button>Create Order</Button>
    </ActionBar>
  );
}
