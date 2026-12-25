import { Tag } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tag size="sm">Welding</Tag>
      <Tag size="sm">First Aid</Tag>
      <span className="type-helper-01 text-text-secondary">and 5 more</span>
    </div>
  );
}
