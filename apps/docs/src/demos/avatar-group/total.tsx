import { AvatarGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <AvatarGroup
      colorful
      label="Students"
      total={42}
      max={3}
      people={[{ name: "Arthur Reed" }, { name: "Alice Whitman" }, { name: "Scott Foster" }]}
    />
  );
}
