import {
  Button,
  Menu,
  MenuContent,
  MenuItem,
  MenuSubmenu,
  MenuSubmenuContent,
  MenuSubmenuTrigger,
  MenuTrigger,
} from "@vera-ui/react";

export default function Example() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>Pay Stub</MenuTrigger>
      <MenuContent>
        <MenuItem>Open</MenuItem>
        <MenuSubmenu>
          <MenuSubmenuTrigger>Download As</MenuSubmenuTrigger>
          <MenuSubmenuContent>
            <MenuItem>PDF</MenuItem>
            <MenuItem>CSV</MenuItem>
          </MenuSubmenuContent>
        </MenuSubmenu>
      </MenuContent>
    </Menu>
  );
}
