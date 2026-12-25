import { Badge } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-6 type-body-01">
      <span className="flex items-center gap-2">
        Drafts <Badge count={4} tone="danger" />
      </span>
      <span className="flex items-center gap-2">
        Old Files <Badge count={81} tone="danger" />
      </span>
    </div>
  );
}
