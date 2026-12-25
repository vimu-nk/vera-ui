import { ActionBar, Button } from "@vera-ui/react";

export default function Example() {
  return (
    <ActionBar note="Draft saved 2 min ago">
      <Button variant="secondary">Cancel</Button>
      <Button>Create Order</Button>
    </ActionBar>
  );
}
