import { Button, ButtonGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <ButtonGroup aria-label="Purchase Order">
      <Button variant="secondary">Print</Button>
      <Button variant="secondary">Email</Button>
      <Button variant="secondary">Duplicate</Button>
      <Button variant="secondary">Save Draft</Button>
      <Button>Place Order</Button>
    </ButtonGroup>
  );
}
