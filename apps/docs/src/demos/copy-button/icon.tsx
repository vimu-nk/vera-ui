import { CopyButton } from "@vera-ui/react";

export default function Example() {
  return (
    <dl className="grid grid-cols-[auto_auto] items-center gap-x-6 gap-y-1 type-body-01">
      <dt className="text-text-secondary">Employee ID</dt>
      <dd className="flex items-center gap-1 type-code-02">
        EMP-04821
        <CopyButton iconOnly size="sm" value="EMP-04821" label="Copy Employee ID" />
      </dd>
      <dt className="text-text-secondary">Bank Reference</dt>
      <dd className="flex items-center gap-1 type-code-02">
        ACH-2026-1187
        <CopyButton iconOnly size="sm" value="ACH-2026-1187" label="Copy Bank Reference" />
      </dd>
    </dl>
  );
}
