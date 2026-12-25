import { DotsThree, EnvelopeSimple, LinkSimple, Printer, Trash } from "@phosphor-icons/react";
import {
  Icon,
  IconButton,
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@vera-ui/react";

export default function Example() {
  return (
    <Menu>
      <MenuTrigger
        render={<IconButton variant="secondary" icon={DotsThree} label="More for This Report" />}
      />
      <MenuContent>
        <MenuGroup>
          <MenuGroupLabel>Share</MenuGroupLabel>
          <MenuItem icon={<Icon icon={LinkSimple} />} shortcut={["mod", "l"]}>
            Copy Link
          </MenuItem>
          <MenuItem icon={<Icon icon={EnvelopeSimple} />}>Send by Email</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem icon={<Icon icon={Printer} />} shortcut={["mod", "p"]}>
          Print
        </MenuItem>
        <MenuItem icon={<Icon icon={Trash} />} tone="danger">
          Delete Report
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
