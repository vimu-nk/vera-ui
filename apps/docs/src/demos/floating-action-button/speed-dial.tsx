import { CalendarPlus, Camera, FilePlus } from "@phosphor-icons/react";
import { FloatingActionButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="relative h-80 w-72 max-w-full overflow-hidden rounded-overlay border border-border-subtle-01 bg-layer-01">
      <FloatingActionButton
        label="Create"
        position="absolute"
        showOn="always"
        actions={[
          { label: "Leave Request", icon: CalendarPlus },
          { label: "Expense Claim", icon: FilePlus },
          { label: "Scan Receipt", icon: Camera },
        ]}
      />
    </div>
  );
}
