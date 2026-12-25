import { MagnifyingGlass, Printer, Trash } from "@phosphor-icons/react";
import { IconButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-1">
      <IconButton icon={MagnifyingGlass} label="Search" />
      <IconButton icon={Printer} label="Print" />
      <IconButton icon={Trash} label="Delete" />
    </div>
  );
}
