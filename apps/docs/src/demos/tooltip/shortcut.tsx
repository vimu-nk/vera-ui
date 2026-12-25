import { Button, Tooltip } from "@vera-ui/react";

export default function Example() {
  return (
    <Tooltip content="Save" shortcut={["mod", "s"]}>
      <Button>Save Order</Button>
    </Tooltip>
  );
}
