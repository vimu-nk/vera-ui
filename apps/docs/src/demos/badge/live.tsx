import { Bell } from "@phosphor-icons/react";
import { Badge, IconButton } from "@vera-ui/react";

export default function Example() {
  return (
    <Badge count={12} tone="danger" label="unread messages">
      <IconButton variant="secondary" icon={Bell} label="Notifications" />
    </Badge>
  );
}
