import { Button, ButtonGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <ButtonGroup aria-label="Leave Request">
      <Button>Approve</Button>
      <Button variant="secondary">Ask a Question</Button>
      <Button variant="ghost">Decline</Button>
    </ButtonGroup>
  );
}
