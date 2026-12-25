import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  MenuItem,
  MenuSeparator,
} from "@vera-ui/react";

export default function Example() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 w-72 max-w-full items-center justify-center rounded-container border border-border-strong-01 border-dashed bg-layer-01 p-4 text-center type-body-01">
        Right-click here, or press and hold on a phone.
      </ContextMenuTrigger>
      <ContextMenuContent>
        <MenuItem>Open Shift</MenuItem>
        <MenuItem>Copy to Next Week</MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger">Delete Shift</MenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
