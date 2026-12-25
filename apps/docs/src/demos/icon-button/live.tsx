import { ArrowClockwise, PencilSimple, Printer } from "@phosphor-icons/react";
import { IconButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-1">
      <IconButton icon={PencilSimple} label="Edit Class Schedule" />
      <IconButton icon={Printer} label="Print" shortcut={["mod", "p"]} />
      <IconButton icon={ArrowClockwise} label="Refresh" />
    </div>
  );
}
