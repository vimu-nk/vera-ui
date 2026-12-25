import { MenuButton, MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator } from "@vera-ui/react";

export default function Example() {
  return (
    <MenuButton label="Assign To">
      <MenuGroup>
        <MenuGroupLabel>Payroll Team</MenuGroupLabel>
        <MenuItem>Nicole Parker</MenuItem>
        <MenuItem>Arthur Reed</MenuItem>
      </MenuGroup>
      <MenuSeparator />
      <MenuGroup>
        <MenuGroupLabel>Finance Team</MenuGroupLabel>
        <MenuItem>Grace Oakley</MenuItem>
        <MenuItem disabled>Tom Beckett (on leave)</MenuItem>
      </MenuGroup>
    </MenuButton>
  );
}
