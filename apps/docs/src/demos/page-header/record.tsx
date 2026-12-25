import { Copy, Trash } from "@phosphor-icons/react";
import { Lozenge, PageHeader, RecordPager } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="p-6">
      <PageHeader
        sticky={false}
        title="Invoice 2087"
        status={<Lozenge tone="warning">Waiting</Lozenge>}
        pager={
          <RecordPager
            noun="Invoice"
            size="sm"
            position={3}
            total={42}
            onPrevious={() => undefined}
            onNext={() => undefined}
          />
        }
        action={{ id: "approve", label: "Approve" }}
        actions={[
          { id: "copy", label: "Duplicate", icon: Copy },
          { id: "delete", label: "Delete", icon: Trash, tone: "danger", menuOnly: true },
        ]}
        facts={[
          { label: "Customer", value: "Lansdowne Traders" },
          { label: "Total", value: "$4,505" },
          { label: "Due Date", value: "December 27, 2026" },
          { label: "Owner", value: "Tom Beckett" },
        ]}
      />
    </div>
  );
}
