import { AccountMenu, MenuItem } from "@vera-ui/react";

export default function Example() {
  return (
    <AccountMenu name="Arthur Reed" email="arthur@vera-works.example" onSignOut={() => undefined}>
      <MenuItem>Your Profile</MenuItem>
      <MenuItem>Your Pay Stubs</MenuItem>
    </AccountMenu>
  );
}
