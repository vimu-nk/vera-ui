import { FloppyDisk } from "@phosphor-icons/react";
import { IconButton, MenuButton, MenuItem } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-center gap-3">
      <IconButton icon={FloppyDisk} label="Save" shortcut={["mod", "s"]} variant="secondary" />
      <MenuButton label="Edit">
        <MenuItem shortcut={["mod", "z"]}>Undo</MenuItem>
        <MenuItem shortcut={["mod", "d"]}>Duplicate</MenuItem>
      </MenuButton>
    </div>
  );
}
