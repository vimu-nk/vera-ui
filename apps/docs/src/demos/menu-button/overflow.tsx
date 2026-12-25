import { Archive, Copy, PencilSimple, Trash } from "@phosphor-icons/react";
import { Icon, MenuItem, MenuSeparator, OverflowMenu } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-80 max-w-full items-center justify-between rounded-container border border-border-subtle-01 bg-layer-01 py-2 ps-4 pe-2">
      <div>
        <div className="type-heading-compact-01">Bay 4: Toyota Hiace</div>
        <div className="type-helper-01 text-text-secondary">Oil service, due 2:30 PM</div>
      </div>
      <OverflowMenu label="Actions for Bay 4">
        <MenuItem icon={<Icon icon={PencilSimple} />}>Edit Booking</MenuItem>
        <MenuItem icon={<Icon icon={Copy} />}>Duplicate</MenuItem>
        <MenuItem icon={<Icon icon={Archive} />}>Archive</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<Icon icon={Trash} />} tone="danger">
          Cancel Booking
        </MenuItem>
      </OverflowMenu>
    </div>
  );
}
