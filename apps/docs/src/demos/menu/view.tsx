import {
  Button,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [sort, setSort] = useState("name");
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>View</MenuTrigger>
      <MenuContent>
        <MenuCheckboxItem defaultChecked>Show Photos</MenuCheckboxItem>
        <MenuCheckboxItem>Show People Who Left</MenuCheckboxItem>
        <MenuSeparator />
        <MenuRadioGroup value={sort} onValueChange={setSort}>
          <MenuGroupLabel>Sort By</MenuGroupLabel>
          <MenuRadioItem value="name">Name</MenuRadioItem>
          <MenuRadioItem value="start">Start Date</MenuRadioItem>
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
