import { Avatar } from "@vera-ui/react";
import { faces } from "../pictures";

export default function Example() {
  return (
    <div className="flex items-center gap-4">
      <Avatar name="Nicole Parker" image={faces.nicole} size="2xl" />
      <Avatar name="Nicole Parker" size="2xl" />
    </div>
  );
}
