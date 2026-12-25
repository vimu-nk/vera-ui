import { CopyButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-center gap-1 type-code-02">
      INV-2026-0418
      <CopyButton iconOnly size="sm" value="INV-2026-0418" label="Copy Invoice Number" />
    </div>
  );
}
