import { Moon } from "@phosphor-icons/react";
import { Avatar } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-4">
      <Avatar name="Arthur Reed" size="xl" />
      <Avatar name="Lansdowne Traders" kind="thing" size="xl" />
      <Avatar name="Night Shift" kind="thing" icon={Moon} size="xl" />
    </div>
  );
}
