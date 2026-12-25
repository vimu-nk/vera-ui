import { Plus, Trash } from "@phosphor-icons/react";
import { IconButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <IconButton icon={Plus} label="Add Vehicle" />
      <IconButton icon={Plus} label="Add Vehicle" variant="secondary" />
      <IconButton icon={Plus} label="Add Vehicle" variant="subtle" />
      <IconButton icon={Plus} label="Add Vehicle" variant="primary" iconWeight="bold" />
      <IconButton icon={Trash} label="Delete Vehicle" variant="danger-quiet" />
    </div>
  );
}
