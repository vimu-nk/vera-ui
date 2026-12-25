import { ArrowsMerge, Stamp, Swap } from "@phosphor-icons/react";
import { IconButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-1">
      <IconButton icon={Stamp} label="Post to Ledger" />
      <IconButton icon={ArrowsMerge} label="Reconcile" />
      <IconButton icon={Swap} label="Reverse Entry" />
    </div>
  );
}
