import { Button, Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@vera-ui/react";

export default function Example() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>Order 4471</MenuTrigger>
      <MenuContent>
        <MenuItem>Copy Link</MenuItem>
        <MenuItem>Print Order</MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger">Cancel Order</MenuItem>
      </MenuContent>
    </Menu>
  );
}
