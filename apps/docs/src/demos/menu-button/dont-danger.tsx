import { MenuButton, MenuItem } from "@vera-ui/react";

export default function Example() {
  return (
    <MenuButton label="Trip Options">
      <MenuItem>Cancel Trip</MenuItem>
      <MenuItem>Change Driver</MenuItem>
      <MenuItem>Change Route</MenuItem>
    </MenuButton>
  );
}
