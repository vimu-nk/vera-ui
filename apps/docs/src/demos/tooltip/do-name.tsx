import { Printer } from "@phosphor-icons/react";
import { IconButton, Tooltip } from "@vera-ui/react";

export default function Example() {
  return (
    <Tooltip content="Print Label">
      <IconButton variant="secondary" icon={Printer} label="Print Label" />
    </Tooltip>
  );
}
