import { ChatCircle } from "@phosphor-icons/react";
import { Badge, IconButton } from "@vera-ui/react";

export default function Example() {
  return (
    <Badge dot tone="emphasis" label="New replies">
      <IconButton variant="secondary" icon={ChatCircle} label="Messages" />
    </Badge>
  );
}
