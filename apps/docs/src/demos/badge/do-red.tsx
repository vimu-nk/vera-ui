import { Badge } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-6 type-body-01">
      <span className="flex items-center gap-2">
        Drafts <Badge count={4} />
      </span>
      <span className="flex items-center gap-2">
        Overdue <Badge count={2} tone="danger" />
      </span>
    </div>
  );
}
