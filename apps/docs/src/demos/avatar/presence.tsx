import { Avatar } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-4">
      <Avatar name="Tom Beckett" size="xl" presence="online" />
      <Avatar name="Grace Oakley" size="xl" presence="away" />
      <Avatar name="Martin Gardner" size="xl" presence="busy" />
      <Avatar name="Alice Whitman" size="xl" presence="offline" />
    </div>
  );
}
