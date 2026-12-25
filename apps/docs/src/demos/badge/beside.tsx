import { Badge } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid w-56 gap-2 type-body-01">
      <div className="flex items-center justify-between">
        Open Repairs <Badge count={8} label="open repairs" />
      </div>
      <div className="flex items-center justify-between">
        Waiting for Parts <Badge count={128} label="waiting" />
      </div>
      <div className="flex items-center justify-between">
        Late <Badge count={2} tone="danger" label="late" />
      </div>
    </div>
  );
}
