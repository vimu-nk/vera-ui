import { Divider } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex h-5 items-center gap-3 type-body-01">
      <span>Transport</span>
      <Divider orientation="vertical" />
      <span>New York</span>
      <Divider orientation="vertical" />
      <span>86 people</span>
    </div>
  );
}
