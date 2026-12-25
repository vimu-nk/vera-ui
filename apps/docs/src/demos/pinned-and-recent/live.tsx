import { PinButton, PinnedAndRecent, usePinnedAndRecent } from "@vera-ui/react";
import { usePathname } from "your-router";

const records = [
  { id: "/invoices/2087", label: "Invoice 2087", href: "/invoices/2087" },
  { id: "/people/417", label: "Nicole Parker", href: "/people/417" },
  { id: "/orders/4471", label: "Order 4471", href: "/orders/4471" },
];

export default function Example() {
  const path = usePathname("/orders/4471");
  const record = records.find((each) => each.id === path) ?? null;
  const lists = usePinnedAndRecent({
    current: record,
    initial: { pinned: records.slice(0, 1), recent: records.slice(1) },
  });
  return (
    <div className="grid w-64 gap-4">
      <PinnedAndRecent state={lists} current={path} />
      {record && (
        <p className="flex items-center gap-2 type-body-01">
          {record.label}
          <PinButton size="sm" record={record} state={lists} />
        </p>
      )}
    </div>
  );
}
