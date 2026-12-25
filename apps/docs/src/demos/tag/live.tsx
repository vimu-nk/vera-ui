import { FirstAid } from "@phosphor-icons/react";
import { Tag } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Tag color="blue">Finance</Tag>
      <Tag color="purple">Night Shift</Tag>
      <Tag icon={FirstAid} color="green">
        First Aider
      </Tag>
    </div>
  );
}
