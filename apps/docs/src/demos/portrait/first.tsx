import { Avatar, Portrait } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-3">
      <Avatar size="2xl" name="Robin Hale" image={<Portrait name="Robin Hale" />} />
      <Avatar
        size="2xl"
        name="Nicole Parker"
        image={<Portrait name="Nicole Parker" gender="woman" />}
      />
      <Avatar
        size="2xl"
        name="Scott Foster"
        image={<Portrait name="Scott Foster" gender="man" />}
      />
    </div>
  );
}
