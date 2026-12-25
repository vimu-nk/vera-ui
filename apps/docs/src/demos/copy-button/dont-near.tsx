import { CopyButton } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-64 items-center justify-between">
      <span className="type-code-02">INV-2026-0418</span>
      <CopyButton value="INV-2026-0418" variant="primary" />
    </div>
  );
}
