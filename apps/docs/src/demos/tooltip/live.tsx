import { Button, Tooltip } from "@vera-ui/react";

export default function Example() {
  return (
    <Tooltip content="Weighed on December 23, 2:10 PM">
      <Button variant="secondary">3.8 t</Button>
    </Tooltip>
  );
}
