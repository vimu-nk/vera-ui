import { Button, ButtonGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <ButtonGroup aria-label="Purchase Order">
      <Button>Place Order</Button>
      <Button variant="secondary">Save Draft</Button>
    </ButtonGroup>
  );
}
