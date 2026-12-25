import { FloatingActionButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="relative h-32 w-72 max-w-full rounded-overlay border border-border-subtle-01 bg-layer-01">
      <FloatingActionButton
        label="New Request"
        extended
        align="center"
        position="absolute"
        showOn="always"
      />
    </div>
  );
}
