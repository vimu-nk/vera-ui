import { Money, Truck } from "@phosphor-icons/react";
import { type NotificationItem, NotificationPanel } from "@vera-ui/react";
import { useState } from "react";

const start = Date.UTC(2026, 11, 23, 9);
const messages: NotificationItem[] = [
  {
    id: "1",
    title: "Diana Shaw asked for 3 days of leave",
    date: start - 4 * 60_000,
    unread: true,
    actor: { name: "Diana Shaw" },
    kind: { id: "leave", label: "Leave Requests" },
  },
  {
    id: "2",
    title: "Order 4471 is on its way to Providence",
    date: start - 52 * 60_000,
    unread: true,
    icon: Truck,
  },
  { id: "3", title: "The November payroll is closed", date: start - 26 * 3_600_000, icon: Money },
];

export default function Example() {
  const [items, setItems] = useState(messages);
  return (
    <div className="w-96 max-w-full">
      <NotificationPanel
        items={items}
        now={start}
        onReadChange={(ids, read) =>
          setItems(items.map((item) => (ids.includes(item.id) ? { ...item, unread: !read } : item)))
        }
      />
    </div>
  );
}
