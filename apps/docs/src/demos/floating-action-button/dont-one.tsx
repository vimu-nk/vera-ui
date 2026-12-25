import { Trash } from "@phosphor-icons/react";
import { FloatingActionButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="relative h-32 w-full">
      <FloatingActionButton label="Delete Claim" icon={Trash} position="absolute" showOn="always" />
    </div>
  );
}
