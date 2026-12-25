import {
  Menu,
  Menubar,
  MenubarTrigger,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
} from "@vera-ui/react";

export default function Example() {
  return (
    <Menubar>
      <Menu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenuContent>
          <MenuItem shortcut={["mod", "o"]}>Open Report</MenuItem>
          <MenuItem shortcut={["mod", "p"]}>Print</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenuContent>
          <MenuItem shortcut={["mod", "z"]}>Undo</MenuItem>
          <MenuItem shortcut={["mod", "shift", "z"]}>Redo</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenuContent>
          <MenuCheckboxItem defaultChecked>Show Grid</MenuCheckboxItem>
          <MenuCheckboxItem>Show Totals</MenuCheckboxItem>
        </MenuContent>
      </Menu>
    </Menubar>
  );
}
