import { MenuButton, MenuItem, MenuSeparator } from "@vera-ui/react";

export default function Example() {
  return (
    <MenuButton label="Trip Options">
      <MenuItem>Change Driver</MenuItem>
      <MenuItem>Change Route</MenuItem>
      <MenuSeparator />
      <MenuItem tone="danger">Cancel Trip</MenuItem>
    </MenuButton>
  );
}
