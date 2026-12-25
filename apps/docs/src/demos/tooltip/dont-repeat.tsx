import { Button, Tooltip } from "@vera-ui/react";

export default function Example() {
  return (
    <Tooltip content="Save">
      <Button variant="secondary">Save</Button>
    </Tooltip>
  );
}
